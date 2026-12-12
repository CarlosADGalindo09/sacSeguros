# 06. Auditoría de base de datos

La estructura es comprensible y, en la base local, los datos son coherentes. La integridad depende por completo del código: no hay llaves foráneas, hay pocos índices y el esquema se modifica solo al arrancar el backend.

## Alcance

Se revisaron 47 entidades del código y la base de datos **local** `aseguradora` (MariaDB 11.4.13, InnoDB, utf8mb4), únicamente con `SELECT`, `EXPLAIN` e `information_schema`. No se ejecutó ningún cambio. **La base de producción no se revisó**, así que sus diferencias están pendientes.

## Hallazgos

| ID | Prioridad | Hallazgo | Evidencia | Plan | Situación |
|---|---|---|---|---|---|
| BD-01 | P0 | Editar un seguro ya certificado borra su vínculo con Safelink | Confirmado en código | Fase 1 | **Corregido** |
| BD-02 | P1 | Eliminación física de seguros sin revisar estatus ni factura | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| BD-03 | P1 | Se puede timbrar dos veces o con cliente equivocado | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| BD-04 | P1 | Cancelar un complemento de pago no restaura el saldo | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| BD-05 | P1 | Operaciones de varios pasos sin transacción | Confirmado en código | Fase 2 | Parcial |
| BD-06 | P1 | Cambiar el domicilio predeterminado afecta a todos los clientes | Confirmado en código | Fase 1 | **Corregido** |
| BD-07 | P1 | Carga con dos remolques: el segundo contenedor copia datos del primero | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| BD-08 | P1 | El esquema se sincroniza solo al arrancar | Confirmado en código | Fase 3 | Parcial |
| BD-09 | P2 | Sin llaves foráneas ni relaciones | Confirmado en código | Fase 3 | Pendiente de diagnóstico |
| BD-10 | P2 | Faltan índices en columnas consultadas con frecuencia | Confirmado en código | Fase 3 | Preparado |
| BD-11 | P2 | Importes guardados en punto flotante | Confirmado en código | Fase 3 | Pendiente de diagnóstico |
| BD-12 | P2 | Folio de cotización calculado con el último id | Confirmado en código | Fase 2 | **Corregido en fase 2; índice listo en fase 3** |
| BD-13 | P2 | Esquema local distinto de las entidades y tablas sin uso | Confirmado en código | Fase 3 | Parcial |

## Relaciones

Ninguna está declarada en la base de datos ni en TypeORM. Este diagrama se reconstruyó a partir de las consultas. Una línea significa "el código las une por ese campo".

```mermaid
erDiagram
  cliente_base ||--o{ clientes : idClienteBaseC
  cliente_base ||--o{ beneficiarios : idClienteBaseB
  cliente_base ||--o{ usuarios : idEmpresaU
  cliente_base ||--o{ seguros : idClienteBaseSeg
  perfiles ||--o{ usuarios : idPerfilU
  clientes ||--o{ domicilio_cliente : idClienteDC
  clientes ||--o{ distribuidor_cliente : idClienteDC
  distribuidores ||--o{ distribuidor_cliente : idDistribuidorDC
  clientes ||--o{ comisionista_cliente : idClienteCC
  comisionistas ||--o{ comisionista_cliente : idComisionistaCC
  clientes ||--o{ seguros : idClienteSeg
  beneficiarios ||--o{ seguros : idBeneficiarioSeg
  asegurados ||--o{ seguros : idProveedorSeg
  cotizaciones ||--o{ seguros : idCotizacionSeg
  facturas ||--o{ seguros : idFacturaSeg
  clientes ||--o{ facturas : idClienteF
  facturas ||--o{ factura_conceptos : idFacturaFC
  facturas ||--o{ facturas_pagos : idFacturaFP
  facturas ||--o{ facturas_pagos : idComplementoPagoFP
  seguros ||--o{ comision_pagada : idSeguroCP
  usuarios ||--o{ bitacora : idUsuarioB
```

`seguros` también se relaciona con los catálogos de país, estado, transporte, buque, embarque, carretera, traslado, ubicación, puerto, mercancía, empaque, moneda, contenedor, vehículo, línea de transporte y transportista.

Se usa `0` como "sin relación" en `idFacturaSeg`, `idCotizacionSeg` e `idComplementoPagoFP`. Para crear llaves foráneas habrá que pasarlos a `NULL` (BD-09).

## Índices

### Los que existen

| Tabla | Índice |
|---|---|
| `comision_pagada` | Único por seguro, tipo y beneficiario: evita pagar dos veces |
| `factura_conceptos` | `idFacturaFC` |
| `monedas` | Único `codigoM` |
| `usuarios` | Único `correoU` |

`agentes_cotizacion` define índices en su entidad, pero la tabla no existe en la base local.

### Los que se proponen

Cada uno responde a una consulta que existe hoy. **No deben aplicarse sin repetir `EXPLAIN` con volumen real.**

| Prioridad | Índice | Consulta que lo necesita | Evidencia |
|---|---|---|---|
| 1 | `seguros (idFacturaSeg)` | Listado y detalle de facturas; actualización de estatus | `EXPLAIN`: ALL con búfer de unión |
| 1 | `seguros (idClienteSeg)` | Comisiones, dashboard y acceso por cliente | `EXPLAIN`: ALL |
| 1 | `codigo_postal (nomCodigoPostal)` | Consulta nueva de REN-01 | Tabla de 156,836 filas sin índice por código |
| 2 | `seguros (numGuiaSeg)` | `verify-guia-existe`, al capturar | `EXPLAIN`: ALL |
| 2 | `seguros (idUsuarioSeg)` | Listado propio del usuario | `seguros.service.ts`, `findAllMisSeguros` |
| 2 | `facturas (idClienteF, idEstatusF)` | Cuentas por cobrar, adeudos y clientes bloqueados | `reportes.service.ts`, `dashboard.service.ts` |
| 2 | `facturas_pagos (idFacturaFP)` y `(idComplementoPagoFP)` | Pagos por factura y cancelación de complementos | `facturas-pagos.service.ts:30,34` |
| 2 | `bitacora (fechaB)` | Consulta por rango | `EXPLAIN`: ALL |
| 3 | `seguros (numContenedorUnoSeg)` y `(numContenedorDosSeg)` | `verify-contenedor-existe` | `seguros.service.ts:898-930` |
| 3 | `seguros (idEstatusSeg, fechaCertificadoSeg)` | Comisiones y clientes sin asegurar | `comisiones.service.ts` |
| 3 | `clientes (idClienteBaseC)`, `beneficiarios (idClienteBaseB)`, `domicilio_cliente (idClienteDC)` | Listados por cliente | Servicios correspondientes |
| 3 | `distribuidor_cliente (idClienteDC)`, `comisionista_cliente (idClienteCC)` | Costo mínimo y comisiones | `clientes.service.ts:82` |
| 3 | `puerto_aeropuerto (idModalidadPA)`, `estados (idPaisE)` | Catálogos del formulario de seguro | Servicios correspondientes |

Índices únicos recomendados, después de confirmar que no hay repetidos en producción: `cotizaciones (folioCot)` (BD-12) y `facturas (uuidF)`.

## Integridad de los datos locales

| Comprobación | Resultado |
|---|---|
| Seguros con cliente inexistente | 0 |
| Seguros con factura inexistente | 0 |
| RFC de clientes repetidos | 0 |
| Folios de cotización repetidos | 0 |
| Seguros certificados sin vínculo con Safelink (BD-01) | 0 |
| Clientes sin domicilio predeterminado (BD-06) | 0 |

Son 17 seguros y 8 facturas: un resultado limpio aquí no garantiza lo mismo en producción. Estas son las consultas recomendadas para producción, **de solo lectura**:

```sql
-- BD-01: certificados que perdieron su vínculo
SELECT COUNT(*) FROM seguros WHERE idEstatusSeg >= 2 AND numOperacionSafelinkSeg IS NULL;

-- BD-06: clientes con domicilios y ninguno predeterminado
SELECT idClienteDC FROM domicilio_cliente GROUP BY idClienteDC HAVING SUM(isDefaultDC) = 0;

-- BD-04: facturas cuyo abonado no coincide con sus pagos (tipo 1, no canceladas)
SELECT f.idFactura, f.abonadoF, COALESCE(SUM(p.pagoFP), 0) AS pagos
FROM facturas f LEFT JOIN facturas_pagos p ON p.idFacturaFP = f.idFactura
WHERE f.idTipoF = 1 AND f.idEstatusF > 1
GROUP BY f.idFactura, f.abonadoF
HAVING ABS(COALESCE(f.abonadoF, 0) - pagos) > 0.01;

-- BD-03: seguros cuya factura está cancelada o pertenece a otro cliente
SELECT s.idSeguro FROM seguros s JOIN facturas f ON f.idFactura = s.idFacturaSeg
WHERE f.idEstatusF = 0 OR f.idClienteF <> s.idClienteSeg;
```

## Entidades frente al esquema local

| Diferencia | Detalle |
|---|---|
| Tablas que faltan en la base local | `agentes_cotizacion`, `transportistas` |
| Columnas que faltan en `seguros` | `idTransportistaSeg`, `isMonitoreoSatelitalSeg`, `isMonitoreoEspecializadoSeg`, `costoMonitoreoSatelitalSeg` |
| Columna que falta en `cotizaciones` | `idClienteCot` |
| Columna que falta en `empresa` | `costoMonitoreoSatelitalE` |
| Tablas sin entidad | `comisiones`, `rango_comision`, ambas vacías y sin uso en consultas |

Las columnas restantes coinciden por nombre. La base local está atrasada respecto al código; se actualizaría al arrancar el backend.

## Transacciones

| Operación | Transacción |
|---|---|
| Procesar comisiones | Sí |
| Crear y editar solicitud libre | Sí |
| Eliminar solicitud de factura | Sí |
| Complemento de pago, PUE, cancelación y solicitud de factura | **No** (BD-05) |
| Alta de cliente con domicilio | **No** |
| Alta de varios contenedores | **No** |
| Cambio de domicilio predeterminado | **No** (BD-06) |

## Eliminaciones

| Tipo | Tablas |
|---|---|
| Baja lógica | `clientes`, `beneficiarios`, `cotizaciones`, `usuarios`, `perfiles`, `cliente_base` y la mayoría de los catálogos |
| Borrado físico | `seguros`, `domicilio_cliente`, `asegurados`, `comisionista_cliente`, `distribuidor_cliente`, `facturas_pagos` al cancelar, y solicitudes de factura |

El borrado físico de `seguros` es el más delicado (BD-02).

## Respaldos y cambios de esquema

No hay evidencia de respaldos en el repositorio (INF-02). Combinado con `synchronize: true` (BD-08), un cambio en una entidad podría borrar una columna sin copia previa. **Es la primera condición que conviene asegurar, antes de tocar cualquier otra cosa.**

## Detalle de hallazgos

### BD-01 · P0 · Editar un seguro ya certificado borra su vínculo con Safelink

**Estado:** Confirmado en código. **Categoría:** DATABASE. **Plan:** Fase 1. **Situación:** Corregido.

- **Avance:** Desde estatus 2 responde 409 sin llamar a Safelink; un dato que Safelink no regrese ya no se borra. Desde certificado solo se corrigen vehículo, chofer y segundo beneficiario, que no van a Safelink ni al cálculo.
- **Dónde:** `seguros/seguros.service.ts:935-1300 (asignación en 1262-1281)`; `frontend/…/seguros/page.tsx (botón Editar)` (líneas del código auditado, antes de corregir)
- **Problema:** `PATCH /api/seguros/:id` solo llama a Safelink si el estatus es 1. En los demás casos guarda `null` en `idSeguroSafelinkSeg`, `numOperacionSafelinkSeg`, `numSeguridadSafelinkSeg` y los importes del proveedor. No valida estatus y el botón Editar siempre está activo para SAC.
- **Riesgo:** Corregir un dato simple en un seguro certificado, facturado o pagado elimina su número de operación, su liga al certificado y sus costos.
- **Consecuencias:** Pérdida de información en un uso normal: ya no se podría descargar el certificado desde SAC, y la utilidad y las comisiones quedarían mal. En la BD local no hay casos; **producción está pendiente de revisar**.
- **Solución recomendada:** Rechazar con 409 la edición en estatus 2 o mayor, o permitir solo una lista de campos sin efecto en la póliza. Nunca escribir `null` si no hubo respuesta nueva de Safelink. Deshabilitar el botón en pantalla.
- **Cómo comprobarlo:** En pruebas, editar un seguro en estatus 2 y comparar los tres campos. En producción, solo lectura: `SELECT COUNT(*) FROM seguros WHERE idEstatusSeg >= 2 AND numOperacionSafelinkSeg IS NULL`.

### BD-02 · P1 · Eliminación física de seguros sin revisar estatus ni factura

**Estado:** Confirmado en código. **Categoría:** DATABASE. **Plan:** Fase 2. **Situación:** Corregido en fase 2.

- **Avance:** El perfil 3 ya no puede eliminar. Para el personal, el borrado lleva la condición en el mismo DELETE: solo una solicitud (estatus 0) sin factura; si no, 409.
- **Dónde:** `seguros/seguros.service.ts:1764-1782`; `seguros/seguros.controller.ts:225`; `frontend/…/seguros/page.tsx:675` (líneas del código auditado, antes de corregir)
- **Problema:** La pantalla solo permite borrar en estatus 0, pero el API ejecuta `DELETE FROM seguros` en cualquier estatus, también para el perfil 3 con seguros de su cliente.
- **Riesgo:** Se puede borrar un seguro certificado, facturado o pagado.
- **Consecuencias:** Factura y comisiones sin respaldo; no es recuperable sin copia de seguridad.
- **Solución recomendada:** Permitir solo estatus 0 y sin factura, con 409 en otro caso. Valorar baja lógica.
- **Cómo comprobarlo:** `DELETE` de un seguro en estatus 3 en pruebas.

### BD-03 · P1 · Se puede timbrar dos veces o con cliente equivocado

**Estado:** Confirmado en código. **Categoría:** DATABASE. **Plan:** Fase 2. **Situación:** Corregido en fase 2.

- **Avance:** Timbrar bloquea la factura o el seguro: dos peticiones al mismo tiempo llegan una sola vez a SICOFI. Solo se timbra un seguro calculado y sin factura, y el cliente se toma del seguro. La solicitud de factura exige seguros calculados, sin factura y del mismo cliente.
- **Dónde:** `facturas/facturas.service.ts:330-378`; `facturas/facturas.service.ts:240-325`; `facturas/facturas.service.ts:779-823` (líneas del código auditado, antes de corregir)
- **Problema:** `createFacturaSeguros` no revisa `idEstatusSeg` ni `idFacturaSeg` y toma el cliente del cuerpo. `solicitarFactura` no valida estatus 3, facturas previas ni que todos los seguros sean del mismo cliente: queda el último. `create` valida estatus, pero sin bloqueo entre dos peticiones simultáneas.
- **Riesgo:** Doble clic, reintento o dos usuarios a la vez pueden generar dos CFDI por el mismo seguro.
- **Consecuencias:** Cancelaciones ante el SAT, cartera duplicada y factura a cliente incorrecto.
- **Solución recomendada:** Leer dentro de una transacción con bloqueo de fila, validar estatus 3 e `idFacturaSeg = 0`, tomar el cliente del seguro y marcar "en proceso" antes de llamar a SICOFI.
- **Cómo comprobarlo:** Dos peticiones simultáneas con SICOFI simulado.

### BD-04 · P1 · Cancelar un complemento de pago no restaura el saldo

**Estado:** Confirmado en código. **Categoría:** DATABASE. **Plan:** Fase 2. **Situación:** Corregido en fase 2.

- **Avance:** Cancelar un complemento borra sus pagos y recalcula abonado, saldo, parcialidad y estatus de cada factura y de sus seguros. Cancelar una PUE pagada borra su pago y sus seguros quedan en calculado y sin factura, para volver a facturarse. Una factura con complementos vigentes no se cancela: primero se cancelan los complementos (decisiones del 11/12/2026).
- **Dónde:** `facturas/facturas.service.ts:924-980`; `facturas/facturas.service.ts:826-853` (líneas del código auditado, antes de corregir)
- **Problema:** Se borran los pagos y la factura regresa a "pendiente", pero no se corrigen `abonadoF`, `restaF` ni el número de parcialidad. Al cancelar una factura PUE pagada tampoco se eliminan sus filas de `facturas_pagos`.
- **Riesgo:** Factura pendiente con saldo cero o incorrecto. El complemento valida el saldo, así que no se podría volver a pagar.
- **Consecuencias:** Cuentas por cobrar, estado de cuenta y gráfica de pagos reales con cifras equivocadas.
- **Solución recomendada:** Recalcular el saldo desde los pagos vigentes dentro de la misma transacción y definir qué pasa con los pagos de una PUE cancelada.
- **Cómo comprobarlo:** Factura de 1,000, pago de 400, cancelar el complemento: debe quedar 0 abonado y 1,000 pendiente.

### BD-05 · P1 · Operaciones de varios pasos sin transacción

**Estado:** Confirmado en código. **Categoría:** DATABASE. **Plan:** Fase 2. **Situación:** Parcial.

- **Avance:** Facturación (timbrado, complemento, PUE, solicitud y cancelación) y el alta de cliente con su domicilio ya son todo o nada. Faltan el alta de beneficiario y la de contenedores, que llaman a Safelink antes de guardar.
- **Dónde:** [facturas/facturas.service.ts:513-695,849-939,1010-1104](../../backend/src/facturas/facturas.service.ts#L513); [seguros/seguros.service.ts:629-861,1472-1587](../../backend/src/seguros/seguros.service.ts#L629); [clientes/clientes.service.ts:31-67](../../backend/src/clientes/clientes.service.ts#L31); [beneficiarios/beneficiarios.service.ts](../../backend/src/beneficiarios/beneficiarios.service.ts) (create)
- **Problema:** Complemento de pago, PUE, solicitud, cancelación, alta de cliente con domicilio y alta de contenedores hacen varias escrituras independientes.
- **Riesgo:** Un fallo intermedio deja datos a medias, por ejemplo un pago registrado y la factura sin actualizar.
- **Consecuencias:** Correcciones manuales en la BD.
- **Solución recomendada:** Agrupar las escrituras en `manager.transaction`, como ya hacen comisiones, facturas libres y `eliminarSolicitud`. Las llamadas externas van fuera, con estado intermedio y conciliación.
- **Cómo comprobarlo:** Simular un error en la segunda escritura.

### BD-06 · P1 · Cambiar el domicilio predeterminado afecta a todos los clientes

**Estado:** Confirmado en código. **Categoría:** DATABASE. **Plan:** Fase 1. **Situación:** Corregido.

- **Avance:** Solo se desmarcan los domicilios del mismo cliente, dentro de una transacción.
- **Dónde:** `domicilio-cliente/domicilio-cliente.service.ts:49-57` (líneas del código auditado, antes de corregir)
- **Problema:** Al editar un domicilio como predeterminado se quita la marca a todos los demás domicilios de la tabla, sin filtrar por cliente y sin `await`. El alta sí filtra por cliente (líneas 19-24).
- **Riesgo:** Con una sola edición, el resto de los clientes se queda sin domicilio predeterminado.
- **Consecuencias:** Pérdida de configuración de otros clientes. En la BD local no hay casos; producción está pendiente de revisar.
- **Solución recomendada:** Agregar `idClienteDC` al criterio y esperar la operación, en transacción.
- **Cómo comprobarlo:** Dos clientes de prueba con predeterminado; editar uno y revisar el otro. En producción, contar clientes con domicilios y ninguno predeterminado.

### BD-07 · P1 · Carga con dos remolques: el segundo contenedor copia datos del primero

**Estado:** Confirmado en código. **Categoría:** DATABASE. **Plan:** Fase 2. **Situación:** Corregido en fase 2.

- **Avance:** El segundo remolque toma tipo, número, tamaño y suma del contenedor dos. Sin prueba automática: el alta de carga con dos remolques requiere el flujo completo de Safelink.
- **Dónde:** `seguros/seguros.service.ts:511-600` (líneas del código auditado, antes de corregir)
- **Problema:** En `createCarga` con doble remolque se guardan para el contenedor dos el número, tipo, tamaño y suma del contenedor uno, y el atributo se calcula con la suma uno.
- **Riesgo:** El registro no identifica el segundo contenedor.
- **Consecuencias:** Cobertura con datos incorrectos en caso de siniestro.
- **Solución recomendada:** Usar los campos "Dos" en todo el bloque.
- **Cómo comprobarlo:** Crear en pruebas un full con contenedores distintos y comparar la fila y el envío.

### BD-08 · P1 · El esquema se sincroniza solo al arrancar

**Estado:** Confirmado en código. **Categoría:** DATABASE. **Plan:** Fase 3. **Situación:** Parcial.

- **Avance:** synchronize se controla con SINCRONIZAR_ESQUEMA (activo por omisión, como hasta ahora). Nuevo revisar-esquema: muestra sin ejecutarlo el SQL que el arranque aplicaría y marca lo que borra datos. Se confirmó en TypeORM que un cambio de tipo o longitud borra y recrea la columna. Se agregó TIPO_DB: con mariadb desaparecen 137 ALTER redundantes que hoy se repiten en cada arranque si el servidor es MariaDB. Falta decidir cuándo apagar synchronize en producción.
- **Dónde:** [app.module.ts:67](../../backend/src/app.module.ts#L67)
- **Problema:** `synchronize: true` es fijo, sin distinguir ambiente. No hay migraciones.
- **Riesgo:** Renombrar o cambiar el tipo de un campo de entidad puede borrar la columna y sus datos en el siguiente arranque.
- **Consecuencias:** Pérdida de datos durante un despliegue, sin historial del cambio.
- **Solución recomendada:** Mínimo, sin cambiar la decisión: respaldo automático antes de cada despliegue y revisión del SQL en un ambiente previo. Recomendado: `synchronize` por variable de ambiente, apagado en producción, y migraciones revisadas.
- **Cómo comprobarlo:** Arrancar contra una copia con un campo renombrado y revisar el registro SQL.
- **Nota:** Conservar `synchronize: true` fue una decisión de la dirección del proyecto. Se documenta el riesgo; no se cambiará sin autorización.

### BD-09 · P2 · Sin llaves foráneas ni relaciones

**Estado:** Confirmado en código. **Categoría:** DATABASE. **Plan:** Fase 3. **Situación:** Pendiente de diagnóstico.

- **Avance:** 01_diagnostico.sql cuenta las referencias rotas de las relaciones críticas y los 0 usados como "sin relación". Las llaves se agregan cuando esas cuentas estén en cero, empezando por facturas_pagos, factura_conceptos y domicilio_cliente.
- **Dónde:** information_schema de la BD local: 0 llaves foráneas en 47 tablas; 47 entidades sin @ManyToOne/@OneToMany
- **Problema:** Las relaciones existen solo en consultas escritas a mano.
- **Riesgo:** La BD acepta ids inexistentes. Con `INNER JOIN` en clientes y beneficiarios, un registro con referencia rota desaparece del listado.
- **Consecuencias:** Registros huérfanos difíciles de detectar. En la BD local no se encontraron entre seguros, clientes y facturas.
- **Solución recomendada:** Primero limpiar y convertir los `0` usados como "sin relación" a `NULL`; después agregar llaves por etapas, empezando por `facturas_pagos`, `factura_conceptos` y `domicilio_cliente`.
- **Cómo comprobarlo:** Consultas de huérfanos sobre una copia de producción.

### BD-10 · P2 · Faltan índices en columnas consultadas con frecuencia

**Estado:** Confirmado en código. **Categoría:** DATABASE. **Plan:** Fase 3. **Situación:** Preparado.

- **Avance:** Nueve índices respaldados por consultas reales declarados como manuales (synchronize: false: el arranque no los crea ni los borra) con su SQL en backend/sql/fase3/02_indices.sql y los EXPLAIN de comparación en 03_explain.sql. Una prueba ejecuta los scripts y confirma que el arranque no los toca. Se aplican después de repetir EXPLAIN con volumen real, como pide la auditoría.
- **Dónde:** EXPLAIN local: type ALL en seguros por idClienteSeg, numGuiaSeg e idFacturaSeg, y en bitacora por fechaB; Solo 4 índices secundarios en toda la BD
- **Problema:** Las búsquedas y uniones principales recorren la tabla completa.
- **Riesgo:** Los tiempos crecerán con el volumen. **Hoy no hay impacto medible**: la BD local tiene 17 seguros y 8 facturas.
- **Consecuencias:** Listados y reportes lentos a futuro.
- **Solución recomendada:** Índices respaldados por consultas reales, listados en 06_AUDITORIA_BASE_DE_DATOS.md. Aplicarlos después de repetir EXPLAIN con volumen de producción.
- **Cómo comprobarlo:** EXPLAIN antes y después sobre una copia de producción.

### BD-11 · P2 · Importes guardados en punto flotante

**Estado:** Confirmado en código. **Categoría:** DATABASE. **Plan:** Fase 3. **Situación:** Pendiente de diagnóstico.

- **Avance:** 01_diagnostico.sql lista las columnas en punto flotante y genera la consulta que mide sus decimales. El cambio a DECIMAL no puede hacerse por la entidad mientras synchronize esté activo: TypeORM borraría y recrearía cada columna y se perderían los datos. Se hará con ALTER TABLE ... MODIFY revisado, después del respaldo y ensayado sobre una copia.
- **Dónde:** backend/src/clientes/entities; backend/src/empresa/entities; backend/src/distribuidores/entities; backend/src/cotizaciones/entities; [seguros/entities/seguros.entity.ts](../../backend/src/seguros/entities/seguros.entity.ts) (incrementalSeg, cuotaAsignadaClienteSeg, ivaAsignadoSeg); [seguros/seguros.service.ts:1505,1517](../../backend/src/seguros/seguros.service.ts#L1505)
- **Problema:** Cuotas, costos e importes usan `float`, que no representa con exactitud los decimales. `saveCalculoCostos` compara cuota y costo de la cotización con `!=`.
- **Riesgo:** Diferencias de centavos, y una diferencia de precisión desliga la cotización del seguro.
- **Consecuencias:** Descuadres y cotizaciones sin marcar como procesadas.
- **Solución recomendada:** Pasar a `DECIMAL` con la precisión que cada campo necesite y comparar con tolerancia.
- **Cómo comprobarlo:** Comparar valores antes y después sobre una copia.

### BD-12 · P2 · Folio de cotización calculado con el último id

**Estado:** Confirmado en código. **Categoría:** DATABASE. **Plan:** Fase 2. **Situación:** Corregido en fase 2; índice listo en fase 3.

- **Avance:** El folio se deriva del id que genera la base, dentro de una transacción. La primera cotización ya no responde 404. En la fase 3 se declaró el índice único UQ_cotizaciones_folio como manual y se preparó su SQL (backend/sql/fase3/02_indices.sql); se crea en producción después de confirmar con 01_diagnostico.sql que no hay folios repetidos.
- **Dónde:** `cotizaciones/cotizaciones.service.ts:152-185` (líneas del código auditado, antes de corregir)
- **Problema:** El folio es "último id + 1", se lee antes de insertar y no hay índice único. Con la tabla vacía, crear la primera cotización responde 404.
- **Riesgo:** Dos cotizaciones simultáneas reciben el mismo folio.
- **Consecuencias:** Folios duplicados ante el cliente. No hay duplicados en la BD local.
- **Solución recomendada:** Insertar, derivar el folio del id generado dentro de una transacción y agregar índice único.
- **Cómo comprobarlo:** Dos altas simultáneas y un alta con tabla vacía.

### BD-13 · P2 · Esquema local distinto de las entidades y tablas sin uso

**Estado:** Confirmado en código. **Categoría:** DATABASE. **Plan:** Fase 3. **Situación:** Parcial.

- **Avance:** revisar-esquema compara cualquier base contra las entidades. En la local: 8 cambios reales (2 tablas y 6 columnas que faltan porque no se ha sincronizado), 4 valores por omisión con funciones y 137 diferencias falsas por usar el tipo mysql con MariaDB; comisiones y rango_comision no tienen entidad. Falta ejecutarlo contra producción.
- **Dónde:** Comparación de las 47 entidades contra information_schema local; backend/src/cotizaciones/entities; backend/src/transportistas/entities
- **Problema:** En la BD local faltan las tablas `agentes_cotizacion` y `transportistas` y seis columnas (`seguros` 4, `cotizaciones` 1, `empresa` 1). Existen `comisiones` y `rango_comision`, vacías y sin entidad.
- **Riesgo:** La BD local no se ha sincronizado con el código actual. No prueba nada sobre producción.
- **Consecuencias:** Monitoreo satelital, transportistas y agentes no pueden probarse en esa BD hasta actualizarla.
- **Solución recomendada:** Comparar también producción. Decidir si se retiran las dos tablas heredadas.
- **Cómo comprobarlo:** Repetir la comparación en producción, solo lectura.

## Entidades

| Tabla | Entidad | Columnas en la entidad | Columnas en la BD local | Filas locales | Índices definidos |
|---|---|---|---|---|---|
| `agentes_cotizacion` | [AgentesCotizacion](../../backend/src/cotizaciones/entities/agentes-cotizacion.entity.ts#L6) | 9 | **no existe** | — | Index(['idClienteBaseAC', 'idClienteAC']); Index(['idClienteBaseAC', 'nomAgenteAC']) |
| `asegurados` | [Asegurados](../../backend/src/asegurados/entities/asegurados.entity.ts#L3) | 3 | 3 | — | — |
| `beneficiarios` | [Beneficiarios](../../backend/src/beneficiarios/entities/beneficiarios.entity.ts#L3) | 18 | 18 | 105 | — |
| `bitacora` | [Bitacora](../../backend/src/bitacora/entities/bitacora.entity.ts#L6) | 13 | 13 | 528 | Index('IDX_bitacora_fecha',{ synchronize: false }) |
| `buques` | [Buques](../../backend/src/buques/entities/buque.entity.ts#L3) | 2 | 2 | 2,426 | — |
| `carreteras` | [Carreteras](../../backend/src/carreteras/entities/carreteras.entity.ts#L3) | 2 | 2 | — | — |
| `clave_producto_sat` | [ClaveProductoSat](../../backend/src/clave-producto-sat/entities/clave-producto-sat.entity.ts#L3) | 7 | 7 | — | — |
| `cliente_base` | [ClienteBase](../../backend/src/cliente-base/entities/cliente-base.entity.ts#L3) | 3 | 3 | 591 | — |
| `clientes` | [Clientes](../../backend/src/clientes/entities/clientes.entity.ts#L3) | 26 | 26 | 71 | — |
| `codigo_postal` | [CodigoPostal](../../backend/src/codigo-postal/entities/codigo-postal.entity.ts#L4) | 5 | 5 | 156,836 | Index('IDX_codigo_postal_codigo',{ synchronize: false }) |
| `comision_pagada` | [ComisionPagada](../../backend/src/reportes/entities/comision-pagada.entity.ts#L5) | 20 | 20 | — | Unique('UQ_comision_pagada_seguro_beneficiario',['idSeguroCP', 'tipoBeneficiarioCP', 'idBeneficiarioCP']) |
| `comisionista_cliente` | [ComisionistaCliente](../../backend/src/comisionista-cliente/entities/comisionista-cliente.entity.ts#L3) | 3 | 3 | — | — |
| `comisionistas` | [Comisionistas](../../backend/src/comisionistas/entities/comisionistas.entity.ts#L3) | 3 | 3 | — | — |
| `comodities` | [Comodities](../../backend/src/comodities/entities/comodity.entity.ts#L3) | 3 | 3 | 156 | — |
| `conceptos_bitacora` | [ConceptosBitacora](../../backend/src/conceptos-bitacora/entities/conceptos-bitacora.entity.ts#L3) | 2 | 2 | — | — |
| `contenedores` | [Contenedores](../../backend/src/contenedores/entities/contenedores.entity.ts#L3) | 4 | 4 | — | — |
| `cotizaciones` | [Cotizaciones](../../backend/src/cotizaciones/entities/cotizaciones.entity.ts#L7) | 29 | 28 | 53 | Index('UQ_cotizaciones_folio',{ synchronize: false }) |
| `distribuidor_cliente` | [DistribuidorCliente](../../backend/src/distribuidor-cliente/entities/distribuidor-cliente.entity.ts#L3) | 3 | 3 | — | — |
| `distribuidores` | [Distribuidores](../../backend/src/distribuidores/entities/distribuidores.entity.ts#L3) | 5 | 5 | — | — |
| `domicilio_cliente` | [DomicilioCliente](../../backend/src/domicilio-cliente/entities/domicilio-cliente.entity.ts#L3) | 12 | 12 | — | — |
| `embarques` | [Embarques](../../backend/src/embarques/entities/embarques.entity.ts#L3) | 2 | 2 | — | — |
| `empaques` | [Empaques](../../backend/src/empaques/entities/empaques.entity.ts#L3) | 3 | 3 | — | — |
| `empresa` | [Empresa](../../backend/src/empresa/entities/empresa.entity.ts#L3) | 20 | 19 | — | — |
| `estados` | [Estados](../../backend/src/estados/entities/estados.entity.ts#L3) | 4 | 4 | 5,249 | — |
| `factura_conceptos` | [FacturaConceptos](../../backend/src/facturas/entities/factura-conceptos.entity.ts#L5) | 16 | 16 | — | índice `idFacturaFC` |
| `facturas` | [Facturas](../../backend/src/facturas/entities/facturas.entity.ts#L6) | 34 | 34 | 8 | Index('IDX_facturas_cliente_estatus',{ synchronize: false }) |
| `facturas_pagos` | [FacturasPagos](../../backend/src/facturas-pagos/entities/facturas-pagos.entity.ts#L6) | 5 | 5 | — | Index('IDX_facturas_pagos_factura',{ synchronize: false }); Index('IDX_facturas_pagos_complemento',{ synchronize: false }) |
| `forma_pago` | [FormaPago](../../backend/src/forma-pago/entities/forma-pago.entity.ts#L3) | 3 | 3 | — | — |
| `home_imagen` | [HomeImagen](../../backend/src/home/entities/home.entity.ts#L5) | 3 | 3 | — | — |
| `home_pdf` | [HomePdf](../../backend/src/home/entities/home.entity.ts#L17) | 3 | 3 | — | — |
| `linea_transporte` | [LineaTransporte](../../backend/src/linea-transporte/entities/linea-transporte.entity.ts#L3) | 3 | 3 | — | — |
| `monedas` | [Monedas](../../backend/src/monedas/entities/monedas.entity.ts#L3) | 4 | 4 | — | único `codigoM` |
| `motivo_cancelacion` | [MotivoCancelacion](../../backend/src/motivo-cancelacion/entities/motivo-cancelacion.entity.ts#L3) | 3 | 3 | — | — |
| `paises` | [Paises](../../backend/src/paises/entities/paises.entity.ts#L3) | 3 | 3 | — | — |
| `perfiles` | [Perfiles](../../backend/src/perfiles/entities/perfiles.entity.ts#L3) | 6 | 6 | — | — |
| `proceso` | [Proceso](../../backend/src/proceso/entities/proceso.entity.ts#L3) | 3 | 3 | — | — |
| `puerto_aeropuerto` | [PuertoAeropuerto](../../backend/src/puerto-aeropuerto/entities/puerto-aeropuerto.entity.ts#L3) | 3 | 3 | 10,133 | — |
| `regimen_fiscal` | [RegimenFiscal](../../backend/src/regimen-fiscal/entities/regimen-fiscal.entity.ts#L3) | 2 | 2 | — | — |
| `seguros` | [Seguros](../../backend/src/seguros/entities/seguros.entity.ts#L6) | 103 | 99 | 17 | Index('IDX_seguros_factura',{ synchronize: false }); Index('IDX_seguros_cliente',{ synchronize: false }); Index('IDX_seguros_guia',{ synchronize: false }); Index('IDX_seguros_usuario',{ synchronize: false }) |
| `sumas_aseguradas_contenedor` | [SumasAseguradasContenedor](../../backend/src/sumas-aseguradas-contenedor/entities/sumas-aseguradas-contenedor.entity.ts#L3) | 3 | 3 | — | — |
| `transportes` | [Transportes](../../backend/src/transportes/entities/transportes.entity.ts#L3) | 2 | 2 | — | — |
| `transportistas` | [Transportistas](../../backend/src/transportistas/entities/transportistas.entity.ts#L3) | 4 | **no existe** | — | — |
| `traslados` | [Traslados](../../backend/src/traslados/entities/traslados.entity.ts#L3) | 3 | 3 | — | — |
| `ubicaciones_bienes` | [UbicacionesBienes](../../backend/src/ubicaciones-bienes/entities/ubicaciones-bienes.entity.ts#L3) | 2 | 2 | — | — |
| `uso_cfdi` | [UsoCfdi](../../backend/src/uso-cfdi/entities/uso-cfdi.entity.ts#L3) | 3 | 3 | — | — |
| `usuarios` | [Usuarios](../../backend/src/usuarios/entities/usuarios.entity.ts#L15) | 9 | 9 | — | único `correoU` |
| `vehiculos` | [Vehiculos](../../backend/src/vehiculos/entities/vehiculos.entity.ts#L3) | 3 | 3 | — | — |

## Diccionario de datos

El tipo de la entidad viene del código; el tipo, nulo y predeterminado, de la base local. Se incluyen todos los campos de las 47 entidades.

<details><summary><code>agentes_cotizacion</code> (9 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idAgenteCotizacion` | llave autogenerada | **falta** | — | — |
| `idClienteBaseAC` | int | **falta** | — | — |
| `idClienteAC` | int | **falta** | — | — |
| `nomAgenteAC` | varchar(105) | **falta** | — | — |
| `contactoAC` | varchar(105) | **falta** | — | — |
| `telefonoAC` | varchar(15) | **falta** | — | — |
| `correoAC` | varchar(105) | **falta** | — | — |
| `idUsuarioAC` | int | **falta** | — | — |
| `idEstatusAC` | int | **falta** | — | — |

</details>

<details><summary><code>asegurados</code> (3 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idAsegurado` | llave autogenerada | int(11) | no | — |
| `nomAsegurado` | varchar(55) | varchar(55) | no | — |
| `isDefaultA` | boolean | tinyint(4) | no | — |

</details>

<details><summary><code>beneficiarios</code> (18 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idBeneficiario` | llave autogenerada | int(11) | no | — |
| `idClienteBaseB` | int | int(11) | no | — |
| `nomBeneficiario` | varchar(65) | varchar(65) | no | — |
| `rfcB` | varchar(15) | varchar(15) | no | — |
| `correoB` | varchar(55) | varchar(55) | no | — |
| `codigoPostalB` | varchar(10) | varchar(10) | no | — |
| `idPaisB` | int | int(11) | no | — |
| `idEstadoB` | int | int(11) | no | — |
| `municipioB` | varchar(255) | varchar(255) | no | — |
| `coloniaB` | varchar(65) | varchar(65) | no | — |
| `calleB` | varchar(65) | varchar(65) | no | — |
| `numExteriorB` | varchar(55) | varchar(55) | no | — |
| `numInteriorB` | varchar(55) | varchar(55) | no | — |
| `idEstatusB` | int | int(11) | no | `1` |
| `idUsuarioB` | int | int(11) | no | — |
| `idBeneficiarioSafeLink` | int | int(11) | no | — |
| `isDeducibleSafelink` | boolean | tinyint(4) | no | `1` |
| `constanciaFiscalB` | varchar(120) | varchar(120) | sí | — |

</details>

<details><summary><code>bitacora</code> (13 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idBitacora` | llave autogenerada | int(11) | no | — |
| `idUsuarioB` | int | int(11) | no | — |
| `nomTablaB` | varchar(55) | varchar(55) | no | — |
| `idAccionB` | int | int(11) | no | — |
| `idRegistroB` | int | int(11) | no | — |
| `fechaB` | date | date | no | `curdate()` |
| `horaB` | time | time | no | `curtime()` |
| `descripcionB` | varchar(500) | varchar(500) | sí | — |
| `detalleB` | longtext | longtext | sí | — |
| `ipB` | varchar(60) | varchar(60) | sí | — |
| `navegadorB` | varchar(120) | varchar(120) | sí | — |
| `rutaB` | varchar(255) | varchar(255) | sí | — |
| `resultadoB` | varchar(10) | varchar(10) | sí | — |

</details>

<details><summary><code>buques</code> (2 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idBuque` | llave autogenerada | int(11) | no | — |
| `nomBuque` | varchar(205) | varchar(205) | no | — |

</details>

<details><summary><code>carreteras</code> (2 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idCarretera` | llave autogenerada | int(11) | no | — |
| `nomCarretera` | varchar(25) | varchar(25) | no | — |

</details>

<details><summary><code>clave_producto_sat</code> (7 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idClaveProductoSat` | llave autogenerada | int(11) | no | — |
| `claveCPS` | varchar(25) | varchar(25) | no | — |
| `servicioCPS` | varchar(105) | varchar(105) | no | — |
| `identificacionCPS` | varchar(55) | varchar(55) | no | — |
| `claveUnidadCPS` | varchar(25) | varchar(25) | no | — |
| `unidadCPS` | varchar(55) | varchar(55) | no | — |
| `descripcionCPS` | varchar(105) | varchar(105) | no | — |

</details>

<details><summary><code>cliente_base</code> (3 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idClienteBase` | llave autogenerada | int(11) | no | — |
| `nomClienteBase` | varchar(65) | varchar(65) | no | — |
| `idEstatusCB` | int | int(11) | no | `1` |

</details>

<details><summary><code>clientes</code> (26 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idCliente` | llave autogenerada | int(11) | no | — |
| `idClienteBaseC` | int | int(11) | no | — |
| `nomCliente` | varchar(65) | varchar(65) | no | — |
| `rfcC` | varchar(15) | varchar(15) | no | — |
| `idRegimenFiscalC` | int | int(11) | no | — |
| `idFormaPagoC` | int | int(11) | no | — |
| `correoC` | varchar(55) | varchar(55) | no | — |
| `codigoPostalC` | varchar(10) | varchar(10) | no | — |
| `idPaisC` | int | int(11) | no | — |
| `idEstadoC` | int | int(11) | no | — |
| `municipioC` | varchar(255) | varchar(255) | no | — |
| `coloniaC` | varchar(65) | varchar(65) | no | — |
| `calleC` | varchar(65) | varchar(65) | no | — |
| `numExteriorC` | varchar(55) | varchar(55) | no | — |
| `numInteriorC` | varchar(55) | varchar(55) | no | — |
| `diasVencimientoC` | int | int(11) | no | — |
| `cuotaAsignadaC` | float | float | no | — |
| `cuotaContenedorUnoC` | float | float | no | — |
| `cuotaContenedorDosC` | float | float | no | — |
| `isDefaultC` | boolean | tinyint(4) | no | — |
| `costoContenedorSecoSafeC` | float | float | sí | — |
| `costoContenedorRefrigeradoSafeC` | float | float | sí | — |
| `costoContenedorIsotanqueSafeC` | float | float | sí | — |
| `costoMinimoSafelinkC` | float | float | sí | — |
| `idEstatusC` | int | int(11) | no | `1` |
| `idUsuarioC` | int | int(11) | no | — |

</details>

<details><summary><code>codigo_postal</code> (5 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idCodigoPostal` | llave autogenerada | int(11) | no | — |
| `nomCodigoPostal` | varchar(20) | varchar(20) | no | — |
| `estadoCP` | varchar(205) | varchar(205) | no | — |
| `municipioCP` | varchar(205) | varchar(205) | no | — |
| `coloniaCP` | varchar(205) | varchar(205) | no | — |

</details>

<details><summary><code>comision_pagada</code> (20 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idComisionPagada` | llave autogenerada | int(11) | no | — |
| `idSeguroCP` | int | int(11) | no | — |
| `tipoBeneficiarioCP` | varchar(15) | varchar(15) | no | — |
| `idBeneficiarioCP` | int | int(11) | no | — |
| `nomBeneficiarioCP` | varchar(65) | varchar(65) | no | — |
| `montoComisionCP` | decimal(15,2) | decimal(15,2) | no | — |
| `idClienteCP` | int | int(11) | no | — |
| `nomClienteCP` | varchar(65) | varchar(65) | no | — |
| `rfcClienteCP` | varchar(15) | varchar(15) | no | — |
| `nomClienteBaseCP` | varchar(65) | varchar(65) | sí | — |
| `idTipoSolicitudCP` | int | int(11) | no | — |
| `tipoSolicitudCP` | varchar(30) | varchar(30) | no | — |
| `tipoContenedorCP` | varchar(30) | varchar(30) | sí | — |
| `numOperacionCP` | varchar(105) | varchar(105) | sí | — |
| `numSeguridadCP` | varchar(105) | varchar(105) | sí | — |
| `fechaCertificadoCP` | datetime | datetime | no | — |
| `subtotalClienteCP` | decimal(15,2) | decimal(15,2) | no | — |
| `subtotalProveedorCP` | decimal(15,2) | decimal(15,2) | no | — |
| `idUsuarioCP` | int | int(11) | no | — |
| `fechaPagoCP` | datetime | datetime | no | — |

</details>

<details><summary><code>comisionista_cliente</code> (3 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idComisionistaCliente` | llave autogenerada | int(11) | no | — |
| `idClienteCC` | int | int(11) | no | — |
| `idComisionistaCC` | int | int(11) | no | — |

</details>

<details><summary><code>comisionistas</code> (3 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idComisionista` | llave autogenerada | int(11) | no | — |
| `nomComisionista` | varchar(65) | varchar(65) | no | — |
| `idEstatusC` | int | int(11) | no | `1` |

</details>

<details><summary><code>comodities</code> (3 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idComodity` | llave autogenerada | int(11) | no | — |
| `nomComodity` | varchar(205) | varchar(205) | no | — |
| `isCargaDeducible` | boolean | tinyint(4) | no | — |

</details>

<details><summary><code>conceptos_bitacora</code> (2 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idConceptoBitacora` | llave autogenerada | int(11) | no | — |
| `nomConceptoBitacora` | varchar(105) | varchar(105) | no | — |

</details>

<details><summary><code>contenedores</code> (4 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idContenedor` | llave autogenerada | int(11) | no | — |
| `nomContenedor` | varchar(55) | varchar(55) | no | — |
| `idTipoContenedorC` | int | int(11) | no | — |
| `idEstatusC` | int | int(11) | no | `1` |

</details>

<details><summary><code>cotizaciones</code> (29 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idCotizacion` | llave autogenerada | int(11) | no | — |
| `idTipoCotizacionCot` | int | int(11) | no | — |
| `idUsuarioCot` | int | int(11) | no | — |
| `folioCot` | varchar(25) | varchar(25) | no | — |
| `nomClienteCot` | varchar(105) | varchar(105) | no | — |
| `idClienteCot` | int | **falta** | — | — |
| `mercanciaCot` | varchar(105) | varchar(105) | sí | — |
| `transporteCot` | varchar(105) | varchar(105) | sí | — |
| `monedaCot` | varchar(105) | varchar(105) | sí | — |
| `sumaAseguradaCot` | decimal(15,2) | decimal(15,2) | sí | — |
| `estadoMercanciaCot` | varchar(105) | varchar(105) | sí | — |
| `sobredimensionadaCot` | varchar(105) | varchar(105) | sí | — |
| `contactoCot` | varchar(105) | varchar(105) | sí | — |
| `telefonoContactoCot` | varchar(15) | varchar(15) | sí | — |
| `correoContactoCot` | varchar(105) | varchar(105) | sí | — |
| `cuotaSeguroCot` | float | float | sí | — |
| `costoSeguroCot` | decimal(15,2) | decimal(15,2) | sí | — |
| `ivaSeguroCot` | decimal(15,2) | decimal(15,2) | sí | — |
| `costoTotalSeguroCot` | decimal(15,2) | decimal(15,2) | sí | — |
| `costoContenedorSecoCot` | decimal(15,2) | decimal(15,2) | sí | — |
| `costoContenedorRefrigeradoCot` | decimal(15,2) | decimal(15,2) | sí | — |
| `costoContenedorIsotanqueCot` | decimal(15,2) | decimal(15,2) | sí | — |
| `calcularContenedorSecoCot` | float | float | sí | — |
| `calcularContenedorRefrigeradoCot` | float | float | sí | — |
| `calcularContenedorIsotanqueCot` | float | float | sí | — |
| `isCuotaVisibleCot` | boolean | tinyint(4) | no | — |
| `idSeguroUtilizadoCot` | int | int(11) | no | `0` |
| `fechaAltaCot` | date | date | no | `curdate()` |
| `idEstatusCot` | int | int(11) | no | `1` |

</details>

<details><summary><code>distribuidor_cliente</code> (3 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idDistribuidorCliente` | llave autogenerada | int(11) | no | — |
| `idClienteDC` | int | int(11) | no | — |
| `idDistribuidorDC` | int | int(11) | no | — |

</details>

<details><summary><code>distribuidores</code> (5 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idDistribuidor` | llave autogenerada | int(11) | no | — |
| `nomDistribuidor` | varchar(65) | varchar(65) | no | — |
| `cuotaAsignadaD` | float | float | no | — |
| `costoMinimoSafelinkD` | float | float | no | — |
| `idEstatusD` | int | int(11) | no | `1` |

</details>

<details><summary><code>domicilio_cliente</code> (12 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idDomicilioCliente` | llave autogenerada | int(11) | no | — |
| `idClienteDC` | int | int(11) | no | — |
| `codigoPostalDC` | varchar(10) | varchar(10) | no | — |
| `idPaisDC` | int | int(11) | no | — |
| `idEstadoDC` | int | int(11) | no | — |
| `municipioDC` | varchar(255) | varchar(255) | no | — |
| `coloniaDC` | varchar(65) | varchar(65) | no | — |
| `calleDC` | varchar(65) | varchar(65) | no | — |
| `numExteriorDC` | varchar(55) | varchar(55) | no | — |
| `numInteriorDC` | varchar(55) | varchar(55) | no | — |
| `diasVencimientoDC` | int | int(11) | no | — |
| `isDefaultDC` | boolean | tinyint(4) | no | — |

</details>

<details><summary><code>embarques</code> (2 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idEmbarque` | llave autogenerada | int(11) | no | — |
| `nomEmbarque` | varchar(25) | varchar(25) | no | — |

</details>

<details><summary><code>empaques</code> (3 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idEmpaque` | llave autogenerada | int(11) | no | — |
| `nomEmpaque` | varchar(105) | varchar(105) | no | — |
| `idEstatusE` | int | int(11) | no | `1` |

</details>

<details><summary><code>empresa</code> (20 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idEmpresa` | llave autogenerada | int(11) | no | — |
| `razonSocialE` | varchar(205) | varchar(205) | no | — |
| `rfcE` | varchar(20) | varchar(20) | no | — |
| `codigoPostalE` | varchar(10) | varchar(10) | no | — |
| `estadoE` | varchar(305) | varchar(305) | no | — |
| `municipioE` | varchar(305) | varchar(305) | no | — |
| `coloniaE` | varchar(105) | varchar(105) | no | — |
| `calleE` | varchar(105) | varchar(105) | no | — |
| `numeroExtE` | varchar(25) | varchar(25) | no | — |
| `numeroIntE` | varchar(25) | varchar(25) | sí | — |
| `costoContenedorSecoSafeSacE` | float | float | no | — |
| `costoContenedorRefrigeradoSafeSacE` | float | float | no | — |
| `costoContenedorIsotanqueSafeSacE` | float | float | no | — |
| `costoMinimoCargaSafeSacE` | float | float | no | — |
| `cuotaIvaE` | float | float | no | — |
| `serieE` | varchar(15) | varchar(15) | no | — |
| `porcentajeComisionComisionistaE` | float | float | no | — |
| `cuotaCuotaMinimaE` | float | float | no | `0` |
| `diasSinAsegurarE` | int | int(11) | no | `14` |
| `costoMonitoreoSatelitalE` | float | **falta** | — | — |

</details>

<details><summary><code>estados</code> (4 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idEstado` | llave autogenerada | int(11) | no | — |
| `idPaisE` | int | int(11) | no | — |
| `claveEstado` | varchar(35) | varchar(35) | no | — |
| `nomEstado` | varchar(205) | varchar(205) | no | — |

</details>

<details><summary><code>factura_conceptos</code> (16 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idFacturaConcepto` | llave autogenerada | int(11) | no | — |
| `idFacturaFC` | int | int(11) | no | — |
| `idClaveProductoFC` | int | int(11) | no | — |
| `claveProdServFC` | varchar(25) | varchar(25) | no | — |
| `claveUnidadFC` | varchar(25) | varchar(25) | no | — |
| `unidadFC` | varchar(55) | varchar(55) | no | — |
| `descripcionFC` | varchar(1000) | varchar(1000) | no | — |
| `cantidadFC` | decimal(18,6) | decimal(18,6) | no | — |
| `valorUnitarioFC` | decimal(18,6) | decimal(18,6) | no | — |
| `importeFC` | decimal(15,2) | decimal(15,2) | no | — |
| `tasaIvaFC` | varchar(10) | varchar(10) | no | — |
| `ivaFC` | decimal(15,2) | decimal(15,2) | no | `0.00` |
| `tasaRetIvaFC` | decimal(8,6) | decimal(8,6) | no | `0.000000` |
| `retIvaFC` | decimal(15,2) | decimal(15,2) | no | `0.00` |
| `tasaRetIsrFC` | decimal(8,6) | decimal(8,6) | no | `0.000000` |
| `retIsrFC` | decimal(15,2) | decimal(15,2) | no | `0.00` |

</details>

<details><summary><code>facturas</code> (34 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idFactura` | llave autogenerada | int(11) | no | — |
| `idTipoF` | int | int(11) | sí | — |
| `idClienteF` | int | int(11) | no | — |
| `serieLocalF` | varchar(25) | varchar(25) | sí | — |
| `folioLocalF` | varchar(10) | varchar(10) | sí | — |
| `fechaFacturaF` | datetime | datetime | sí | — |
| `idFormaPagoF` | int | int(11) | sí | — |
| `metodoPagoF` | varchar(10) | varchar(10) | sí | — |
| `subtotalF` | decimal(15,2) | decimal(15,2) | no | — |
| `ivaF` | decimal(15,2) | decimal(15,2) | no | — |
| `totalF` | decimal(15,2) | decimal(15,2) | no | — |
| `abonadoF` | decimal(15,2) | decimal(15,2) | no | — |
| `restaF` | decimal(15,2) | decimal(15,2) | no | — |
| `idClaveProductoF` | int | int(11) | sí | — |
| `uuidF` | varchar(55) | varchar(55) | sí | — |
| `fechaTimbradoF` | datetime | datetime | sí | — |
| `certificadoSatF` | varchar(55) | varchar(55) | sí | — |
| `certificadoEmisorF` | varchar(55) | varchar(55) | sí | — |
| `selloCfdiF` | varchar(505) | varchar(505) | sí | — |
| `selloSatF` | varchar(505) | varchar(505) | sí | — |
| `cadenaOriginalF` | varchar(1005) | varchar(1005) | sí | — |
| `qrDataF` | varchar(1005) | varchar(1005) | sí | — |
| `objetoImpF` | varchar(15) | varchar(15) | sí | — |
| `lugarExpedicionF` | varchar(10) | varchar(10) | sí | — |
| `xmlF` | longtext | longtext | sí | — |
| `numParcialidadF` | int | int(11) | sí | `0` |
| `fechaAltaF` | datetime | datetime | no | `current_timestamp()` |
| `idEstatusF` | int | int(11) | no | — |
| `idMotivoCancelacionF` | int | int(11) | no | `0` |
| `isFijoF` | boolean | tinyint(4) | no | `0` |
| `origenF` | varchar(10) | varchar(10) | no | `'SEGUROS'` |
| `mensajePdfF` | varchar(1000) | varchar(1000) | sí | — |
| `retIvaF` | decimal(15,2) | decimal(15,2) | no | `0.00` |
| `retIsrF` | decimal(15,2) | decimal(15,2) | no | `0.00` |

</details>

<details><summary><code>facturas_pagos</code> (5 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idFacturasPagos` | llave autogenerada | int(11) | no | — |
| `idFacturaFP` | int | int(11) | no | — |
| `idComplementoPagoFP` | int | int(11) | no | — |
| `pagoFP` | decimal(15,2) | decimal(15,2) | no | — |
| `fechaAltaFP` | datetime | datetime | no | `current_timestamp()` |

</details>

<details><summary><code>forma_pago</code> (3 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idFormaPago` | llave autogenerada | int(11) | no | — |
| `claveFormaPago` | varchar(15) | varchar(15) | no | — |
| `nomFormaPago` | varchar(35) | varchar(35) | no | — |

</details>

<details><summary><code>home_imagen</code> (3 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idImagen` | llave autogenerada | int(11) | no | — |
| `urlImagen` | varchar(255) | varchar(255) | no | — |
| `nomImagen` | varchar(55) | varchar(55) | no | — |

</details>

<details><summary><code>home_pdf</code> (3 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idPdf` | llave autogenerada | int(11) | no | — |
| `urlPdf` | varchar(255) | varchar(255) | no | — |
| `nomPdf` | varchar(55) | varchar(55) | no | — |

</details>

<details><summary><code>linea_transporte</code> (3 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idLineaTransporte` | llave autogenerada | int(11) | no | — |
| `nomLineaTransporte` | varchar(55) | varchar(55) | no | — |
| `idEstatusLT` | int | int(11) | no | `1` |

</details>

<details><summary><code>monedas</code> (4 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idMoneda` | llave autogenerada | int(11) | no | — |
| `nomMoneda` | varchar(25) | varchar(25) | no | — |
| `codigoM` | varchar(10) | varchar(10) | no | — |
| `idEstatusM` | int | int(11) | no | `1` |

</details>

<details><summary><code>motivo_cancelacion</code> (3 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idMotivoCancelacion` | llave autogenerada | int(11) | no | — |
| `codigoMC` | varchar(10) | varchar(10) | no | — |
| `motivoCancelacion` | varchar(100) | varchar(100) | no | — |

</details>

<details><summary><code>paises</code> (3 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idPais` | llave autogenerada | int(11) | no | — |
| `clavePais` | varchar(15) | varchar(15) | no | — |
| `nomPais` | varchar(205) | varchar(205) | no | — |

</details>

<details><summary><code>perfiles</code> (6 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idPerfil` | llave autogenerada | int(11) | no | — |
| `nomPerfil` | varchar(50) | varchar(50) | no | — |
| `descripcionPerfil` | varchar(150) | varchar(150) | sí | — |
| `permisosPerfil` | string[] \| null | text | sí | — |
| `esSistemaPerfil` | boolean | tinyint(4) | no | `0` |
| `idEstatusPerfil` | int | int(11) | no | `1` |

</details>

<details><summary><code>proceso</code> (3 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idProceso` | llave autogenerada | int(11) | no | — |
| `fechaProceso` | date | date | no | — |
| `tokenSicofi` | varchar(505) | varchar(505) | no | — |

</details>

<details><summary><code>puerto_aeropuerto</code> (3 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idPuertoAeropuerto` | llave autogenerada | int(11) | no | — |
| `nomPuertoAeropuerto` | varchar(205) | varchar(205) | no | — |
| `idModalidadPA` | int | int(11) | no | — |

</details>

<details><summary><code>regimen_fiscal</code> (2 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idRegimenFiscal` | llave autogenerada | int(11) | no | — |
| `nomRegimenFiscal` | varchar(105) | varchar(105) | no | — |

</details>

<details><summary><code>seguros</code> (103 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idSeguro` | llave autogenerada | int(11) | no | — |
| `idProveedorSeg` | int | int(11) | no | — |
| `idTipoSolicitudSeg` | int | int(11) | no | — |
| `idClienteBaseSeg` | int | int(11) | no | — |
| `idBeneficiarioSeg` | int | int(11) | no | — |
| `nomBeneficiarioDosSeg` | varchar(65) | varchar(65) | sí | — |
| `numGuiaSeg` | varchar(105) | varchar(105) | no | — |
| `fechaCoberturaSeg` | date | date | sí | — |
| `horaCoberturaSeg` | varchar(50) | varchar(50) | sí | — |
| `fechaLlegadaSeg` | date | date | sí | — |
| `nomLineaTransporteSeg` | varchar(65) | varchar(65) | sí | — |
| `idTransportistaSeg` | int | **falta** | — | — |
| `idLineaTransporteSeg` | int | int(11) | sí | — |
| `idVehiculoSeg` | int | int(11) | sí | — |
| `placasSeg` | varchar(25) | varchar(25) | sí | — |
| `marcaSeg` | varchar(25) | varchar(25) | sí | — |
| `colorSeg` | varchar(25) | varchar(25) | sí | — |
| `serieSeg` | varchar(25) | varchar(25) | sí | — |
| `modeloSeg` | varchar(25) | varchar(25) | sí | — |
| `motorSeg` | varchar(35) | varchar(35) | sí | — |
| `nomChoferSeg` | varchar(65) | varchar(65) | sí | — |
| `idTransporteSeg` | int | int(11) | sí | — |
| `idBuqueSeg` | int | int(11) | sí | — |
| `numViajeBuqueSeg` | varchar(35) | varchar(35) | sí | — |
| `idEmbarqueSeg` | int | int(11) | sí | — |
| `isGpsSeg` | boolean | tinyint(4) | no | — |
| `isMalEstadoMercanciaSeg` | boolean | tinyint(4) | no | — |
| `isContinuidadTransitoSeg` | boolean | tinyint(4) | no | — |
| `idCarreteraSeg` | int | int(11) | sí | — |
| `idTrasladoSeg` | int | int(11) | sí | — |
| `idPaisOrigenSeg` | int | int(11) | sí | — |
| `idPaisOrigenCoberturaSeg` | int | int(11) | sí | — |
| `idEstadoOrigenCoberturaSeg` | int | int(11) | no | — |
| `municipioOrigenCoberturaSeg` | varchar(205) | varchar(205) | no | — |
| `idPaisDestinoCoberturaSeg` | int | int(11) | sí | — |
| `idEstadoDestinoCoberturaSeg` | int | int(11) | no | — |
| `municipioDestinoCoberturaSeg` | varchar(205) | varchar(205) | no | — |
| `isRedondoSeg` | boolean | tinyint(4) | no | — |
| `idPaisDestinoRedondoSeg` | int | int(11) | sí | — |
| `idEstadoDestinoRedondoSeg` | int | int(11) | sí | — |
| `municipioDestinoRedondoSeg` | varchar(205) | varchar(205) | sí | — |
| `rutaViajeSeg` | varchar(505) | varchar(505) | sí | — |
| `idUbicacionBienesSeg` | int | int(11) | sí | — |
| `idPuertoCargaSeg` | int | int(11) | sí | — |
| `idPuertoDescargaSeg` | int | int(11) | sí | — |
| `mercanciaSeg` | varchar(1055) | varchar(1055) | sí | — |
| `idComoditySeg` | int | int(11) | sí | — |
| `isCargaSobredimensionadaSeg` | boolean | tinyint(4) | no | — |
| `idEmpaqueSeg` | int | int(11) | sí | — |
| `idMonedaSeg` | int | int(11) | sí | — |
| `costoMercanciaSeg` | decimal(15,2) | decimal(15,2) | sí | — |
| `tipoCambioMxnSeg` | decimal(15,6) | decimal(15,6) | sí | — |
| `costoMercanciaMxnSeg` | decimal(15,2) | decimal(15,2) | sí | — |
| `incrementalSeg` | float | float | sí | — |
| `isContenedorAseguradoSeg` | boolean | tinyint(4) | no | — |
| `isRemolqueFullSeg` | boolean | tinyint(4) | no | — |
| `idTipoContenedorUnoSeg` | int | int(11) | sí | — |
| `numContenedorUnoSeg` | varchar(25) | varchar(25) | sí | — |
| `idTamanoContenedorUnoSeg` | int | int(11) | sí | — |
| `idSumaAseguradaContenedorUnoSeg` | int | int(11) | sí | — |
| `sumaAseguradaContenedorUnoSeg` | decimal(15,2) | decimal(15,2) | sí | — |
| `idTipoContenedorDosSeg` | int | int(11) | sí | — |
| `numContenedorDosSeg` | varchar(25) | varchar(25) | sí | — |
| `idTamanoContenedorDosSeg` | int | int(11) | sí | — |
| `idSumaAseguradaContenedorDosSeg` | int | int(11) | sí | — |
| `sumaAseguradaContenedorDosSeg` | decimal(15,2) | decimal(15,2) | sí | — |
| `observacionSeg` | varchar(505) | varchar(505) | sí | — |
| `idClienteSeg` | int | int(11) | no | — |
| `idDomicilioClienteSeg` | int | int(11) | no | — |
| `subtotalProveedorSeg` | decimal(15,2) | decimal(15,2) | sí | — |
| `ivaTotalProveedorSeg` | decimal(15,2) | decimal(15,2) | sí | — |
| `totalProveedorSeg` | decimal(15,2) | decimal(15,2) | sí | — |
| `cuotaAsignadaClienteSeg` | float | float | sí | — |
| `isCuotaMinimaSeg` | boolean | tinyint(4) | no | `0` |
| `ivaAsignadoSeg` | float | float | sí | — |
| `subtotalClienteSeg` | decimal(15,2) | decimal(15,2) | sí | — |
| `ivaTotalClienteSeg` | decimal(15,2) | decimal(15,2) | sí | — |
| `totalClienteSeg` | decimal(15,2) | decimal(15,2) | sí | — |
| `idSeguroSafelinkSeg` | int | int(11) | sí | — |
| `numOperacionSafelinkSeg` | varchar(105) | varchar(105) | sí | — |
| `numSeguridadSafelinkSeg` | varchar(105) | varchar(105) | sí | — |
| `condicionObligatoriaSafelinkSeg` | longtext | longtext | sí | — |
| `transporteBuqueSafelinkSeg` | longtext | longtext | sí | — |
| `rutasProgramadasSafelinkSeg` | longtext | longtext | sí | — |
| `caminosCuotaSafelinkSeg` | longtext | longtext | sí | — |
| `telefonosCelularesSafelinkSeg` | longtext | longtext | sí | — |
| `sellosCandadosSafelinkSeg` | longtext | longtext | sí | — |
| `revisionExhaustivaSafelinkSeg` | longtext | longtext | sí | — |
| `dimensionesCapacidadSafelinkSeg` | longtext | longtext | sí | — |
| `estadiaSafelinkSeg` | longtext | longtext | sí | — |
| `sistemasMonitoreoSafelinkSeg` | longtext | longtext | sí | — |
| `monitoreoGpsSafelinkSeg` | longtext | longtext | sí | — |
| `textoDefaultSafelinkSeg` | longtext | longtext | sí | — |
| `fechaCertificadoSeg` | datetime | datetime | sí | — |
| `idCotizacionSeg` | int | int(11) | no | `0` |
| `idFacturaSeg` | int | int(11) | no | `0` |
| `idUsuarioSeg` | int | int(11) | no | — |
| `fechaAltaSeg` | datetime | datetime | no | `current_timestamp()` |
| `idEstatusSeg` | int | int(11) | no | — |
| `isFijoSeg` | boolean | tinyint(4) | no | `0` |
| `isMonitoreoSatelitalSeg` | boolean | **falta** | — | — |
| `isMonitoreoEspecializadoSeg` | boolean | **falta** | — | — |
| `costoMonitoreoSatelitalSeg` | float | **falta** | — | — |

</details>

<details><summary><code>sumas_aseguradas_contenedor</code> (3 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idSumaAseguradaContenedor` | llave autogenerada | int(11) | no | — |
| `idTipoContenedorSAC` | int | int(11) | no | — |
| `sumaAseguradaSAC` | float | float | no | — |

</details>

<details><summary><code>transportes</code> (2 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idTransporte` | llave autogenerada | int(11) | no | — |
| `nomTransporte` | varchar(25) | varchar(25) | no | — |

</details>

<details><summary><code>transportistas</code> (4 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idTransportista` | llave autogenerada | **falta** | — | — |
| `nomTransportista` | varchar(65) | **falta** | — | — |
| `isMonitoreoEspecializadoT` | boolean | **falta** | — | — |
| `idEstatusT` | int | **falta** | — | — |

</details>

<details><summary><code>traslados</code> (3 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idTraslado` | llave autogenerada | int(11) | no | — |
| `nomTraslado` | varchar(105) | varchar(105) | no | — |
| `idEstatusT` | int | int(11) | no | `1` |

</details>

<details><summary><code>ubicaciones_bienes</code> (2 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idUbicacionBien` | llave autogenerada | int(11) | no | — |
| `nomUbicacionBien` | varchar(105) | varchar(105) | no | — |

</details>

<details><summary><code>uso_cfdi</code> (3 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idUsoCfdi` | llave autogenerada | int(11) | no | — |
| `claveCfdi` | varchar(25) | varchar(25) | no | — |
| `conceptoCfdi` | varchar(105) | varchar(105) | no | — |

</details>

<details><summary><code>usuarios</code> (9 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idUsuario` | llave autogenerada | int(11) | no | — |
| `nomUsuario` | varchar(65) | varchar(65) | no | — |
| `correoU` | varchar(55) | varchar(55) | no | — |
| `passwordU` | varchar | varchar(255) | no | — |
| `idPerfilU` | int | int(11) | no | — |
| `idEmpresaU` | int | int(11) | no | — |
| `primeraVezU` | int | int(11) | no | `1` |
| `contrasenaSafelinkU` | varchar(35) | varchar(35) | sí | — |
| `idEstatusU` | int | int(11) | no | `1` |

</details>

<details><summary><code>vehiculos</code> (3 campos)</summary>

| Campo | Tipo en la entidad | Tipo en la BD local | Nulo | Predeterminado |
|---|---|---|---|---|
| `idVehiculo` | llave autogenerada | int(11) | no | — |
| `nomVehiculo` | varchar(55) | varchar(55) | no | — |
| `idEstatusV` | int | int(11) | no | `1` |

</details>
