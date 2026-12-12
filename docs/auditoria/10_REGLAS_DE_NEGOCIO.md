# 10. Reglas de negocio

Reglas encontradas en el código, con el lugar donde viven hoy y el lugar donde deben vivir. **El servidor debe ser la única fuente de las reglas de dinero, estatus y acceso.** La web y la app pueden repetir las de captura para responder más rápido, nunca para decidir.

## Cómo leer la clasificación

| Clave | Significado |
|---|---|
| **S** | Solo backend |
| **SC** | Backend, y también en web y app para ayudar al usuario |
| **A** | Debe adaptarse para Flutter |
| **C** | Requiere un cambio porque hoy falta en el servidor o tiene un error |
| **D** | Está duplicada |

## Perfiles

| Perfil | Nombre | Alcance |
|---|---|---|
| 1 | ADMINISTRADOR | Todos los módulos; sus permisos no se pueden modificar |
| 2 | PERSONAL SAC | Módulos configurables, con datos de todos los clientes |
| 3 | PERSONAL DEL CLIENTE | Solo su cliente base (`usuarios.idEmpresaU`) |
| Otros | Personalizados | Permisos elegidos al crearlos |

| Regla | Dónde | Clase |
|---|---|---|
| El perfil se lee de la base de datos en cada petición | `jwt.strategy.ts` | S |
| Los permisos por módulo controlan el menú; en el servidor solo protegen usuarios, perfiles, bitácora y reportes | `permiso.guard.ts`, `Sidebaritems.ts` | SC |
| El perfil 3 es el único perfil de cliente | Backend y frontend | SC |
| El perfil 3 solo debe ver y modificar lo de su cliente base | Servidor, desde la fase 1 | S |
| Solo un administrador gestiona administradores | Servidor, desde la fase 1 | S |
| Los perfiles 1, 2 y 3 no se eliminan ni se renombran | `perfiles.service.ts` | S |
| No se elimina un perfil con usuarios activos | `perfiles.service.ts` | S |

## Seguros

### Tipos de solicitud

| Id | Tipo | Se guarda como |
|---|---|---|
| 17980 | Carga estándar | Un seguro |
| 18013 | Carga con deducible 0 | Un seguro. El tipo lo determina la respuesta de Safelink |
| 18018 | Contenedor | Un seguro por contenedor |

### Estatus

```mermaid
stateDiagram-v2
  [*] --> S0: La captura el cliente
  [*] --> S1: La captura personal de SAC
  S0: 0 Solicitud
  S1: 1 Borrador en Safelink
  S2: 2 Certificado
  S3: 3 Calculado
  S4: 4 Facturado
  S5: 5 Pagado
  S0 --> S1: Enviar a Safelink
  S1 --> S1: Editar
  S1 --> S2: Certificar
  S2 --> S3: Guardar cálculo
  S3 --> S4: Timbrar factura
  S4 --> S5: Pago completo
  S4 --> S3: Cancelar factura
  S5 --> S3: Cancelar factura
  S5 --> S4: Cancelar complemento
  S0 --> [*]: Eliminar
```

Estas son las transiciones previstas. **El servidor todavía no exige todas:** se puede certificar o borrar en cualquier estatus (VAL-07, BD-02) y volver a enviar una solicitud (ERR-05).

### Captura

| Regla | Dónde | Clase |
|---|---|---|
| La solicitud debe hacerse al menos una hora antes del inicio del viaje | Pantalla | SC, **C** |
| Campos obligatorios según transporte, embarque y tipo de viaje | Pantalla | SC, **C** (VAL-01) |
| Número de contenedor con dígito verificador ISO 6346 | Pantalla, dos formularios | SC, **C**, **D** |
| GPS obligatorio en carga | Pantalla | SC, **C** |
| Guía o contenedor repetido: avisa y pide confirmar | Consulta en servidor, decisión en pantalla | SC |
| Cliente bloqueado no puede asegurar | Pantalla | **C** |
| Viaje redondo exige país, estado y municipio de regreso | Pantalla | SC, **C** (VAL-03) |
| Monitoreo especializado: mercancía de la lista, costo de 25,000 USD o más y transportista marcado | `monitoreo-especializado.ts` | S |
| El importe se convierte a pesos con el tipo de cambio de Safelink del día | `seguros.service.ts` | S |

Mercancías con monitoreo especializado, según el inicio de su nombre: alimentos para humanos, forrajes y alimento para animales, complementos alimenticios, autopartes, cosméticos, maquinaria y aluminio.

### Campos obligatorios por transporte

El detalle campo por campo está en el módulo Seguros de [08_INVENTARIO_MODULOS_WEB.md](08_INVENTARIO_MODULOS_WEB.md). Las ubicaciones del bien dependen del transporte y están definidas por rangos de id en `ubicaciones-bienes.service.ts`.

### Precio al cliente

Lo calcula el servidor desde la fase 1 (SEG-06), en `seguros/utils/calculo-costos.ts`. La pantalla usa la misma fórmula para mostrarlo.

**Carga**

```text
prima         = prima capturada, o costo de la mercancía en MXN × cuota / 100
costo mínimo  = distribuidor → cliente → empresa (el primero mayor a 0)
cuota mínima  = prima <= costo mínimo
prima cobrada = costo mínimo si aplica cuota mínima; si no, la prima
subtotal      = prima cobrada + monitoreo satelital, si lo lleva
IVA           = subtotal × IVA asignado al seguro / 100
total         = subtotal + IVA
```

**Contenedor**

```text
costo    = costo del cliente para ese tipo; si es 0, el de la empresa
subtotal = costo en MXN, o costo × tipo de cambio si se cotizó en otra moneda
IVA      = subtotal × IVA asignado al seguro / 100
total    = subtotal + IVA
```

| Regla | Clase |
|---|---|
| Si hay varios distribuidores se usa el costo mínimo más alto (pendiente de confirmar por el negocio) | S, **C** |
| La cuota se calcula solo con la prima, sin el monitoreo, y se guarda con dos decimales | S, **C** |
| El costo del monitoreo debe ser el vigente en la empresa | S, ya validado |
| El monitoreo solo se activa en carga, en estatus 2 y sin factura | S, ya validado |
| Una cotización aplicada se liga solo si la cuota o el costo coinciden | S, **C** (VAL-05) |

### Términos y condiciones adjuntos al certificado

Se aplica la primera regla que se cumpla. Clase S, con pruebas.

| Orden | Condición | Documento |
|---|---|---|
| 1 | Contenedor | HDI |
| 2 | Carga estándar de plantas vivas (mercancía 1653) | CHUBB |
| 3 | Beneficiario fuera de México | AXA |
| 4 | Carga estándar de cobre, farmacéuticos, electrónicos de consumo o mercancía sensible a robo | AIG |
| 5 | Costo hasta el límite | AIG |
| 6 | Costo arriba del límite | AXA |

Límites en USD: 200,000 general; 250,000 harina de pescado; 500,000 perecederos. Se convierten con el tipo de cambio guardado en el seguro. **Pendiente de decisión:** qué documento corresponde a vehículos, motocicletas, obras de arte, animales vivos y mensajería en carga estándar; hoy se decide por monto.

## Cotizaciones

| Estatus | Significado |
|---|---|
| 0 | Eliminada |
| 1 | Activa |
| 2 | Enviada por correo |
| 3 | Procesada: aplicada a un seguro |

| Tipo | Contenido |
|---|---|
| 1 | Carga |
| 2 | Contenedor |
| 3 | Integral: carga y contenedor |

| Regla | Dónde | Clase |
|---|---|---|
| Folio `COT-` con 8 dígitos | `cotizaciones.service.ts` | S, **C** (BD-12) |
| Si se elige un cliente registrado, se guarda su nombre oficial | `cotizaciones.service.ts` | S |
| Se recuerda el último contacto del agente sin modificar al cliente | `cotizaciones.service.ts` | S |
| IVA del 16 % y total | Pantalla | **C** (VAL-04) |
| El perfil 3 no usa este módulo; si llama al API, solo accede a las que creó | Menú y guard | SC |

## Facturas

| Estatus | Significado |
|---|---|
| 0 | Cancelada |
| 1 | Solicitud, sin timbrar |
| 2 | Pendiente de pago |
| 3 | Pagada |

| Tipo y origen | Significado |
|---|---|
| `idTipoF` 1 y 2 | Factura y complemento de pago |
| `origenF` SEGUROS y LIBRE | Proviene de seguros o de conceptos capturados |

```mermaid
stateDiagram-v2
  [*] --> F1: Solicitar factura o solicitud libre
  [*] --> F2: Facturar directo desde el seguro
  F1: 1 Solicitud
  F2: 2 Pendiente de pago
  F3: 3 Pagada
  F0: 0 Cancelada
  F1 --> F2: Timbrar
  F1 --> [*]: Eliminar solicitud
  F2 --> F2: Abono parcial
  F2 --> F3: Pago completo o marcar PUE
  F2 --> F0: Cancelar
  F3 --> F0: Cancelar si es PUE
  F3 --> F2: Cancelar su complemento
```

| Regla | Dónde | Clase |
|---|---|---|
| Solo se timbra una solicitud en estatus 1 | `facturas.service.ts` | S, **C** por concurrencia (BD-03) |
| Todos los seguros de una solicitud son del mismo cliente | Pantalla | **C** (BD-03) |
| Solo se abona a facturas tipo 1 pendientes de pago, del mismo cliente | `facturas.service.ts` | S |
| El abono es mayor a 0 y no supera el saldo | Ambos | SC |
| Una factura PPD pagada no se cancela directamente: primero su complemento | Pantalla | **C** |
| Al cancelar, los seguros regresan a estatus 3 | `facturas.service.ts` | S |
| Cancelar un complemento devuelve el saldo | Incompleta | **C** (BD-04) |
| Factura libre: de 1 a 50 conceptos; importes calculados en el servidor | `cfdi-impuestos.ts` | S |
| IVA permitido: 16 %, 8 %, 0 % o exento | `cfdi-impuestos.ts` y pantalla | SC, **D** |
| Retención de IVA: 0, 4 %, 10.6667 % o 16 %. De ISR: 0, 1.25 % o 10 % | Igual | SC, **D** |
| Solo se editan o eliminan solicitudes en estatus 1 | Ambos | SC |
| Vencimiento: fecha de factura más días de crédito del cliente | Consultas de reportes | S |
| Motivos de cancelación del SAT: 01 a 04 | Catálogo | S |

El motivo 01 exige indicar la factura que sustituye a la cancelada. No se encontró ese dato en la petición; **conviene verificarlo con SICOFI**.

## Comisiones

Reglas confirmadas por la dirección. Clase S, con transacción e índice único.

| Regla | Detalle |
|---|---|
| Cuándo se paga | Desde estatus 2, aunque el cliente no haya pagado |
| Distribuidor, carga | Subtotal sin monitoreo − costo de mercancía × su cuota / 100 |
| Distribuidor, contenedor | No aplica |
| Comisionista, carga | (Subtotal sin monitoreo − subtotal del proveedor) × porcentaje de la empresa |
| Comisionista con cuota mínima | Igual, con el porcentaje de cuota mínima |
| Comisionista, contenedor | Subtotal − costo de empresa, solo si es mayor a 0 |
| Varios beneficiarios | Cada uno recibe el 100 % |
| Doble pago | Lo impide un índice único por seguro, tipo y beneficiario |
| Al procesar | Se rechaza si el total cambió desde que se consultó |

## Clientes, beneficiarios y usuarios

| Regla | Dónde | Clase |
|---|---|---|
| Estatus de cliente: 0 eliminado, 1 activo, 2 bloqueado | `clientes.service.ts` | S |
| El RFC no se repite entre clientes activos | Ambos | SC |
| Un cliente creado por perfil 3 queda en su cliente base | `clientes.service.ts` | S |
| Alta de cliente crea su domicilio predeterminado | `clientes.service.ts` | S, **C** (BD-05) |
| Un solo domicilio predeterminado por cliente | `domicilio-cliente.service.ts` | S |
| No se elimina el domicilio ni el asegurado predeterminado | Servicios | S |
| El beneficiario se registra también en Safelink | `beneficiarios.service.ts` | S |
| Al crear un beneficiario se puede crear a la vez el cliente base y el cliente | `beneficiarios.service.ts` | S |
| La constancia fiscal en PDF llena el formulario | `leerConstanciaFiscal` | S, **A** |
| Aviso de clientes sin asegurar tras N días (14 si no se configura) | `dashboard.service.ts` | S |
| Contraseña de 8 a 64 caracteres (antes 15, SEG-22), mayúscula, número y especial | Ambos | SC, **D** |
| Personal de SAC necesita contraseña de Safelink para operar; el perfil 3 usa la cuenta general | `get-token-safelink.service.ts` | S |
| Al primer ingreso se aceptan términos | Ambos | SC, **A** |

## Catálogos y valores fijos

| Catálogo | Valores |
|---|---|
| Transporte | 1 marítimo, 2 ferroviario, 3 aéreo, 4 terrestre |
| Embarque | 1 internacional, 2 nacional |
| Carretera | 1 ninguna, 2 libre, 3 cuota, 4 libre y cuota |
| Tipo de contenedor | 1 seco, 4 refrigerado, 5 isotanque |
| Moneda | 1 MXN, 2 USD |
| Sumas aseguradas de contenedor (USD) | Seco 10,000 y 15,000; refrigerado 15,000 y 25,000; isotanque 25,000 y 50,000 |
| México | País 92 |
| Bitácora | 1 agregó, 2 editó, 3 inactivó, 4 activó, 5 eliminó, 6 subió certificado, 7 certificó, 8 canceló factura, 9 agregó costo, 10 inició sesión, 11 cerró sesión, 12 solicitó recuperar, 13 restableció, 14 envió correo, 15 error, 16 intento fallido, 17 descargó, 18 otra acción |

Estos números aparecen escritos en varios archivos. Antes de crear la app conviene publicarlos en un endpoint de catálogos con claves legibles, para que Flutter no copie identificadores de la base de datos.

## Reglas duplicadas que conviene unificar

| Regla | Lugares |
|---|---|
| Dígito verificador del contenedor | Formularios de carga y de contenedor |
| Tasas de impuestos | Backend y frontend |
| Regla de contraseña | Backend y frontend |
| Cálculo de IVA | Cotización, dos formularios de certificado y facturas libres |
| Envío a Safelink | Alta, edición y envío de solicitud |
| Permisos y módulos | `permisos.constants.ts` y `Sidebaritems.ts`; deben coincidir |
