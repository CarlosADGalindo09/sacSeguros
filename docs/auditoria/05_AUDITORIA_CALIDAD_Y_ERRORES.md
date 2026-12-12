# 05. Auditoría de calidad y manejo de errores

El código compila sin errores de tipos en ambos proyectos y sigue un patrón reconocible por módulo. Las debilidades son tres: reglas de captura que solo existen en la pantalla, muy pocas pruebas y respuestas del API sin un formato común.

## Resultado de las herramientas

| Comprobación | Resultado |
|---|---|
| `tsc --noEmit`, backend | Sin errores |
| `tsc --noEmit`, frontend | Sin errores |
| `next build`, en una copia | Correcto, 38 páginas |
| `jest`, backend | 1 suite, 18 pruebas, todas pasan |
| Prueba e2e | No se ejecutó: es la de plantilla y espera una ruta que no existe |
| Pruebas del frontend | No hay |
| ESLint, backend | 19,851 errores, de los que 18,364 son de formato; 132 avisos |
| ESLint, frontend | Sin configuración |
| knip, frontend | 31 archivos y 3 dependencias sin uso |

## Hallazgos

| ID | Prioridad | Hallazgo | Evidencia | Plan | Situación |
|---|---|---|---|---|---|
| ERR-03 | P1 | Llamadas a Safelink y SICOFI sin tiempo límite | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| ERR-04 | P1 | Dos llaves de Safelink distintas dentro del mismo flujo | Pendiente de verificación | Fase 1 | Pendiente en el servidor |
| PRU-01 | P1 | Casi no hay pruebas automáticas | Confirmado en código | Fase 1 | **Corregido en fase 1** |
| VAL-01 | P1 | Las reglas de captura de un seguro solo existen en el navegador | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| VAL-02 | P1 | Los arreglos recibidos por el API no se validan | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| VAL-03 | P1 | Al editar una carga, "viaje redondo" aparece siempre activado | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| VAL-07 | P1 | Certificar no comprueba el estatus del seguro | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| ARQ-01 | P2 | API sin versión ni documentación de contrato | Confirmado en código | Fase 4 | **Corregido en fase 4** |
| ARQ-02 | P2 | Archivos demasiado grandes con varias responsabilidades | Confirmado en código | Fase 5 | Pendiente |
| ERR-01 | P2 | Sin formato único de respuestas y errores | Confirmado en código | Fase 4 | **Corregido en fase 4** |
| ERR-02 | P2 | Correos reportados como enviados aunque el proveedor los rechace | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| ERR-05 | P2 | Enviar dos veces una solicitud a Safelink puede duplicar el borrador | Confirmado en código | Fase 2 | Parcial |
| VAL-04 | P2 | El IVA de las cotizaciones está fijo en 16 % | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| VAL-05 | P2 | Las cotizaciones integrales se comparan mal al aplicarlas a una carga | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| VAL-06 | P2 | RFC, correo y tipos de texto sin validar de forma uniforme | Confirmado en código | Fase 4 | **Corregido en fase 4** |
| ARQ-03 | P3 | Acceso al API repetido en cada store | Confirmado en código | Fase 5 | Pendiente |
| ARQ-04 | P3 | Restos de plantilla y código sin uso | Confirmado en código | Fase 5 | Pendiente |
| ARQ-05 | P3 | Tipado débil y formato inconsistente en el backend | Confirmado en código | Fase 5 | Pendiente |
| ARQ-06 | P3 | Datos de empresa permanecen en el navegador tras cerrar sesión | Confirmado en código | Fase 5 | Pendiente |

## Validaciones: pantalla frente a servidor

| Dato | Pantalla | Servidor |
|---|---|---|
| Campos obligatorios del seguro según el transporte | Sí, unos 45 casos | No (VAL-01) |
| Dígito verificador del contenedor (ISO 6346) | Sí | No |
| Solicitud una hora antes del viaje | Sí | No |
| GPS obligatorio en carga | Sí | No |
| Cliente bloqueado no puede asegurar | Sí | No |
| Guía o contenedor repetidos | Aviso y confirmación | Solo consulta |
| Importes del precio al cliente | Cálculo | No se comprueban (SEG-06) |
| IVA de cotización | Fijo en 16 % | No se comprueba (VAL-04) |
| RFC | Longitud y repetido en la lista cargada | Longitud; repetido solo entre clientes activos |
| Saldo al abonar una factura | Sí | **Sí** |
| Conceptos y tasas de factura libre | Sí | **Sí, completo** |
| Filtros de reportes y comisiones | Sí | **Sí, completo** |
| Contraseña | Sí | **Sí, misma regla** |

Las últimas cuatro filas muestran el nivel al que conviene llevar las demás.

## Manejo de errores

### Estado actual

| Capa | Comportamiento |
|---|---|
| Backend | `HttpException` con mensaje en español. Un servicio traduce los errores de Axios. Sin filtro global |
| Frontend | `lib/http.ts` interpreta texto, arreglos, archivos, red caída, 413 y páginas HTML de Nginx: bien resuelto |
| Sesión vencida | Un interceptor único detecta el 401 y lleva al inicio de sesión |
| Bitácora | Registra errores con la acción 15 |

### Códigos que conviene corregir en la versión nueva

| Situación | Hoy | Recomendado |
|---|---|---|
| Identificador no numérico | 406 | 400 |
| La escritura no regresó resultado | 503 | 500 |
| Usuario sin contraseña de Safelink | 404 | 409 |
| Falta tipo de cambio o términos y condiciones | 500 | 409 |
| Detalle que no existe | 200 vacío en algunos casos | 404 |
| Demasiados intentos | No existe | 429 |

## Estándar propuesto para web y móvil

Aplica a las rutas nuevas `/api/v1`. Las actuales se conservan hasta migrar la web.

**Un registro**

```json
{ "data": { "id": 120, "estatus": "CERTIFICADO" }, "meta": { "requestId": "b1f0…" } }
```

**Un listado**

```json
{
  "data": [ { "id": 120 } ],
  "meta": { "page": 1, "pageSize": 25, "total": 340, "requestId": "b1f0…" }
}
```

**Un error**

```json
{
  "error": {
    "code": "SEGURO_NO_EDITABLE",
    "message": "El seguro ya está certificado y no se puede editar.",
    "details": [ { "field": "rfc", "message": "El RFC no es válido." } ],
    "requestId": "b1f0…"
  }
}
```

| Regla | Motivo |
|---|---|
| `code` es estable y en mayúsculas; `message` puede cambiar | La app decide por código, nunca comparando texto |
| `details` solo en errores de captura | Permite marcar cada campo |
| `requestId` siempre presente, también en el encabezado `X-Request-Id` | Relaciona lo que ve el usuario con el registro |
| Los 5xx llevan un mensaje genérico | No expone detalles de proveedores (SEG-20) |
| Importes como texto decimal, por ejemplo `"1500.00"` | Evita errores de redondeo en JavaScript y Dart |
| Fechas en ISO 8601 con zona horaria | Un solo formato para ambos clientes |

**Códigos HTTP**

| Código | Uso |
|---|---|
| 200, 201, 204 | Consulta o cambio, creación, eliminación |
| 400 | Datos inválidos |
| 401, 403 | Sin sesión, sin permiso |
| 404 | No existe, o no pertenece al usuario |
| 409 | El estado actual no permite la acción |
| 413, 415 | Archivo muy grande o de tipo no permitido |
| 422 | El proveedor rechazó los datos por una regla corregible |
| 429 | Demasiados intentos |
| 502, 504 | El proveedor falló o no respondió a tiempo |

En el backend basta un filtro global y un interceptor de respuesta aplicados solo a v1. En React se adapta `getErrorMessage`; en Flutter, un interceptor de Dio convierte `error.code` en una falla de dominio.

## Duplicación y mantenibilidad

| Lugar | Duplicación |
|---|---|
| `seguros.service.ts` | La construcción del envío a Safelink se repite en alta, edición y envío de solicitud |
| `findAll`, `findAllMisSeguros` y `findOne` de seguros | La misma consulta, de unas 130 columnas, en varias versiones |
| Consultas de cotizaciones | La misma lista de columnas en cinco consultas |
| DTO de alta y edición de seguros | 92 campos declarados dos veces |
| Stores del frontend | Bloque de carga, aviso y error en cada acción |
| Formularios de domicilio, cliente y beneficiario | Búsqueda de código postal copiada |

La duplicación ya produjo errores: BD-07 (contenedor dos con datos del uno) es un bloque copiado sin adaptar.

## Pruebas: qué cubrir primero

| Orden | Qué probar | Protege |
|---|---|---|
| 1 | Matriz de acceso: cada endpoint con perfiles 1, 2, 3 y sin sesión | SEG-01 a SEG-08 |
| 2 | Cálculo del precio: cuota normal, mínima, distribuidor, monitoreo, contenedor en MXN y USD | SEG-06, VAL-04 |
| 3 | Estatus del seguro: qué se puede hacer en cada uno | BD-01, BD-02, ERR-05 |
| 4 | Facturación: doble timbrado, parcialidades, cancelación | BD-03 a BD-05 |
| 5 | Comisiones, con las reglas confirmadas | Regresiones |
| 6 | Recorrido completo en navegador con proveedores simulados | Flujo principal |

Las pruebas nunca deben apuntar a la base de datos de desarrollo ni de producción: la sincronización automática alteraría su esquema.

## Detalle

### ERR-03 · P1 · Llamadas a Safelink y SICOFI sin tiempo límite

**Estado:** Confirmado en código. **Categoría:** ERROR_HANDLING. **Plan:** Fase 2. **Situación:** Corregido en fase 2.

- **Avance:** Todas las llamadas a Safelink y SICOFI tienen tiempo límite (TIEMPO_LIMITE_PROVEEDOR_MS, 60 s por omisión). Si se agota responde 504 y avisa que la operación pudo haberse realizado.
- **Dónde:** `seguros/seguros.service.ts:76,187,242,297,646,743,975,1039,1179,1355,1577,1687,1743,1847,1873,1923`; `facturas/sicofi.service.ts:32,48,63,78,110`; `beneficiarios/beneficiarios.service.ts:83,265,312,403`; `utils/get-token-safelink.service.ts:42` (líneas del código auditado, antes de corregir)
- **Problema:** Solo `tipo-cambio.service` (8 s) y la búsqueda de mercancía (5 s) tienen límite. Axios espera sin límite por defecto.
- **Riesgo:** Si el proveedor no responde, la petición queda abierta y el usuario reintenta.
- **Consecuencias:** Pantallas congeladas y, al reintentar, certificados o CFDI duplicados (ver BD-03).
- **Solución recomendada:** Cliente Axios por proveedor con tiempo límite y sin reintento automático en operaciones que crean. Si vence en un timbrado, marcar "por conciliar" y consultar al proveedor antes de repetir.
- **Cómo comprobarlo:** Proveedor simulado que tarda 60 s.

### ERR-04 · P1 · Dos llaves de Safelink distintas dentro del mismo flujo

**Estado:** Pendiente de verificación. **Categoría:** ERROR_HANDLING. **Plan:** Fase 1. **Situación:** Pendiente en el servidor.

- **Avance:** Requiere comparar las llaves de producción. Comando en el documento 17.
- **Dónde:** [seguros/seguros.service.ts:201,256,311,761,1083,1223](../../backend/src/seguros/seguros.service.ts#L201) (API_KEY_PRUEBAS_SAFELINK); [seguros/seguros.service.ts:1844](../../backend/src/seguros/seguros.service.ts#L1844) (API_KEY_SAFELINK)
- **Problema:** Crear y actualizar borradores usa la llave "de pruebas"; enviar una solicitud del cliente y certificar usan la normal.
- **Riesgo:** Si la llave de pruebas apunta a otro ambiente, algunos borradores no existirían en el real.
- **Consecuencias:** Seguros sin cobertura efectiva. **No confirmado:** en producción ambas variables pueden tener el mismo valor.
- **Solución recomendada:** Confirmarlo con Safelink y dejar una sola variable por ambiente.
- **Cómo comprobarlo:** Comparar por hash ambas variables en producción y revisar en Safelink un borrador creado por SAC.

### PRU-01 · P1 · Casi no hay pruebas automáticas

**Estado:** Confirmado en código. **Categoría:** TESTING. **Plan:** Fase 1. **Situación:** Corregido en fase 1.

- **Avance:** Matriz de acceso, cálculo y datos de Safelink con pruebas automáticas. En la fase 2 se agregaron facturación y saldos, envío, certificación y eliminación de seguros, folios y correos. Comisiones sigue pendiente.
- **Dónde:** `seguros/utils/terminos-condiciones.spec.ts (única suite, 18 pruebas)`; `backend/test/app.e2e-spec.ts (plantilla, prueba una ruta que no existe)`; `frontend: sin pruebas` (líneas del código auditado, antes de corregir)
- **Problema:** Solo está cubierta la selección de términos y condiciones. No hay pruebas de permisos, cálculo, facturación, saldos ni comisiones.
- **Riesgo:** Cada corrección de este backlog puede romper algo sin aviso.
- **Consecuencias:** Errores detectados por los usuarios en producción.
- **Solución recomendada:** Empezar por pruebas que fijen el comportamiento actual: matriz de permisos, cálculo del precio, estatus, saldos y comisiones, con Safelink y SICOFI simulados y una BD exclusiva de pruebas.
- **Cómo comprobarlo:** `npx jest --coverage`.

### VAL-01 · P1 · Las reglas de captura de un seguro solo existen en el navegador

**Estado:** Confirmado en código. **Categoría:** VALIDATION. **Plan:** Fase 2. **Situación:** Corregido en fase 2.

- **Avance:** El servidor revisa las mismas reglas de captura que las pantallas antes de llamar a Safelink: origen, destino, mercancía, valores, puertos en marítimo, destino del viaje redondo, GPS, número de contenedor con dígito verificador y cliente no bloqueado. Responde 400 con la lista de errores. En contenedores, si uno falla no se guarda ninguno. La edición revisa el seguro ya combinado con los cambios.
- **Dónde:** `frontend/…/seguros/components/form-seguro-mercancia-safe.tsx:1736 (handleSubmit)`; `frontend/…/seguros/components/form-seguro-contenedor-safe.tsx`; `seguros/dto/create-seguros.dto.ts`; `seguros/dto/update-seguros.dto.ts` (líneas del código auditado, antes de corregir)
- **Problema:** Campos obligatorios por tipo de transporte, dígito verificador del contenedor, GPS y fechas se validan en pantalla. En los DTO casi todos los campos son `@IsOptional()` sin tipo.
- **Riesgo:** Otro cliente del API, como la futura app, o una versión vieja de la pantalla puede crear seguros incompletos.
- **Consecuencias:** Solicitudes rechazadas por Safelink o coberturas mal capturadas. También obliga a copiar las reglas en Flutter.
- **Solución recomendada:** Llevar las reglas al servidor con DTO por tipo de solicitud y validación condicional. La pantalla conserva las suyas para dar respuesta inmediata.
- **Cómo comprobarlo:** Enviar un seguro sin origen, destino ni mercancía directo al API de pruebas.

### VAL-02 · P1 · Los arreglos recibidos por el API no se validan

**Estado:** Confirmado en código. **Categoría:** VALIDATION. **Plan:** Fase 2. **Situación:** Corregido en fase 2.

- **Avance:** El alta de contenedores y el complemento de pago validan cada elemento del arreglo con su DTO y las mismas reglas del resto del API.
- **Dónde:** `seguros/seguros.controller.ts:166`; `facturas/facturas.controller.ts:66` (líneas del código auditado, antes de corregir)
- **Problema:** `@Body()` de tipo `CreateSegurosDto[]` y `FacturaAbonoDto[]`: TypeScript borra ese tipo al compilar, por lo que `ValidationPipe` no aplica los DTO.
- **Riesgo:** Entran importes, ids o campos extra sin revisión, justo en alta de contenedores y complementos de pago.
- **Consecuencias:** Errores 500 o datos inválidos. El complemento sí valida saldo, cliente y estatus en el servicio, lo que reduce el riesgo.
- **Solución recomendada:** Usar `new ParseArrayPipe({ items: … })` o un DTO contenedor con `@ValidateNested`.
- **Cómo comprobarlo:** Enviar `[{"idFactura":"x"}]` en pruebas.

### VAL-03 · P1 · Al editar una carga, "viaje redondo" aparece siempre activado

**Estado:** Confirmado en código. **Categoría:** VALIDATION. **Plan:** Fase 2. **Situación:** Corregido en fase 2.

- **Avance:** Al editar una carga o un contenedor, "viaje redondo" toma el valor guardado. En un alta nueva sigue activado por omisión.
- **Dónde:** `frontend/…/seguros/components/form-seguro-mercancia-safe.tsx:303` (líneas del código auditado, antes de corregir)
- **Problema:** `useState(seguroMerToEdit?.isRedondoSeg || true)` siempre vale `true`, aunque el seguro guardado sea sencillo.
- **Riesgo:** Guardar sin revisar cambia el viaje a redondo.
- **Consecuencias:** Cobertura distinta a la solicitada.
- **Solución recomendada:** Usar `?? true` y convertir 0/1 a booleano. Revisar el mismo patrón en otros campos.
- **Cómo comprobarlo:** Editar en pruebas un seguro no redondo: la casilla debe verse desactivada.

### VAL-07 · P1 · Certificar no comprueba el estatus del seguro

**Estado:** Confirmado en código. **Categoría:** VALIDATION. **Plan:** Fase 2. **Situación:** Corregido en fase 2.

- **Avance:** Solo se certifica un borrador (estatus 1), con la fila bloqueada mientras Safelink responde; una segunda petición recibe 409. La suma asegurada y el tipo de cambio se toman del seguro guardado, no de la pantalla.
- **Dónde:** `seguros/seguros.service.ts:1319-1412`; `seguros/seguros.controller.ts:211` (líneas del código auditado, antes de corregir)
- **Problema:** `PATCH /api/seguros/certificar/:id` no revisa el estatus ni el perfil. Además toma del cuerpo, y no de la base de datos, la suma asegurada del contenedor y el tipo de cambio.
- **Riesgo:** Si Safelink acepta la petición repetida, un seguro facturado o pagado regresa a estatus 2. El perfil 3 puede certificar sus solicitudes sin la revisión de SAC. No se verificó si Safelink rechaza una segunda certificación.
- **Consecuencias:** Facturas ligadas a seguros que vuelven a aparecer como pendientes de calcular, y sumas aseguradas alteradas.
- **Solución recomendada:** Exigir estatus 1 con bloqueo de fila, limitarlo a personal SAC y usar los datos guardados.
- **Cómo comprobarlo:** Certificar en pruebas, con Safelink simulado, un seguro en estatus 4.

### ERR-01 · P2 · Sin formato único de respuestas y errores

**Estado:** Confirmado en código. **Categoría:** ERROR_HANDLING. **Plan:** Fase 4. **Situación:** Corregido en fase 4.

- **Avance:** En /api/v1 las respuestas van como { data, meta: { requestId } } y los errores como { error: { code, message, details, requestId } }, con details por campo en las validaciones. Cada respuesta lleva X-Request-Id. Las rutas sin versión responden exactamente como antes; la web solo aprendió a leer el formato nuevo.
- **Dónde:** `Ver columna "Respuesta" de 09_INVENTARIO_API.md`; `(no existe ningún ExceptionFilter propio)` (líneas del código auditado, antes de corregir)
- **Problema:** Las escrituras regresan `"ok"`, un booleano, un número, la fila de bitácora o la entidad. Los errores no llevan código de negocio y un id inválido responde 406 en vez de 400.
- **Riesgo:** Cada cliente debe interpretar cada endpoint por separado.
- **Consecuencias:** Más código en pantalla y contratos frágiles para Flutter.
- **Solución recomendada:** Adoptar el estándar de 05_AUDITORIA_CALIDAD_Y_ERRORES.md en las rutas `/api/v1`, sin cambiar las actuales hasta migrar la web.
- **Cómo comprobarlo:** Prueba de contrato por endpoint.

### ERR-02 · P2 · Correos reportados como enviados aunque el proveedor los rechace

**Estado:** Confirmado en código. **Categoría:** ERROR_HANDLING. **Plan:** Fase 2. **Situación:** Corregido en fase 2.

- **Avance:** El certificado y la cotización responden 502 si Resend rechaza el correo, y la cotización no pasa a enviada. La notificación interna de solicitud y el correo de cuenta nueva solo registran el rechazo, para no reportar como fallida un alta que sí se guardó.
- **Dónde:** `seguros/utils/send-certificado-mail.service.ts`; `seguros/utils/send-solicitud-mail.service.ts`; `cotizaciones/utils (send-cotizacion-mail)`; `usuarios/utils/mail.service.ts (sendCuentaCliente)` (líneas del código auditado, antes de corregir)
- **Problema:** Resend devuelve los rechazos en `response.error` sin lanzar excepción, y estos envíos no lo revisan. La recuperación de contraseña y cuentas vencidas sí lo hacen.
- **Riesgo:** La pantalla confirma un certificado que nunca salió; la cotización pasa a "enviada".
- **Consecuencias:** El cliente no recibe su documento y nadie se entera.
- **Solución recomendada:** Centralizar el envío en un servicio que revise `error`, registre el identificador y responda 502.
- **Cómo comprobarlo:** Simular `error` en Resend.

### ERR-05 · P2 · Enviar dos veces una solicitud a Safelink puede duplicar el borrador

**Estado:** Confirmado en código. **Categoría:** ERROR_HANDLING. **Plan:** Fase 2. **Situación:** Parcial.

- **Avance:** Solo se envía una solicitud en estatus 0, con la fila bloqueada; una segunda petición recibe 409 y no crea otro borrador. Se guarda el tipo de cambio y la suma del contenedor asegurado en pesos. Falta pasar la ruta de GET a POST, que cambia el contrato (SEG-13).
- **Dónde:** [seguros/seguros.service.ts:1678-1873](../../backend/src/seguros/seguros.service.ts#L1678) (1701)
- **Problema:** `sendSolicitudSafeLink` no revisa que el seguro esté en estatus 0. En carga también asigna `tipoCambioMxnVar`, que no es una columna, por lo que ese dato no se guarda, y pone en 0 la suma del contenedor uno.
- **Riesgo:** Doble clic o recarga crea otro borrador en Safelink y reemplaza el vínculo del primero.
- **Consecuencias:** Borradores sueltos en Safelink y tipo de cambio sin actualizar.
- **Solución recomendada:** Exigir estatus 0 con bloqueo de fila, corregir el nombre del campo y usar POST.
- **Cómo comprobarlo:** Dos llamadas seguidas en pruebas.

### VAL-04 · P2 · El IVA de las cotizaciones está fijo en 16 %

**Estado:** Confirmado en código. **Categoría:** VALIDATION. **Plan:** Fase 2. **Situación:** Corregido en fase 2.

- **Avance:** El servidor calcula IVA y total de la cotización con el IVA configurado de la empresa, al crear y al editar. La pantalla usa el mismo IVA para mostrarlo.
- **Dónde:** `frontend/…/cotizaciones/components/form-cotizacion.tsx:213,220,232,244`; `empresa/entities (cuotaIvaE)`; `cotizaciones/cotizaciones.service.ts` (líneas del código auditado, antes de corregir)
- **Problema:** La cotización calcula IVA y total en el navegador con `.16`, mientras el seguro usa el IVA de empresa. El servidor guarda lo que recibe.
- **Riesgo:** Si cambia el IVA configurado, cotización y seguro no coincidirán.
- **Consecuencias:** Importes cotizados distintos a los facturados.
- **Solución recomendada:** Calcular en el servidor con `cuotaIvaE`.
- **Cómo comprobarlo:** Cambiar el IVA en pruebas y cotizar.

### VAL-05 · P2 · Las cotizaciones integrales se comparan mal al aplicarlas a una carga

**Estado:** Confirmado en código. **Categoría:** VALIDATION. **Plan:** Fase 2. **Situación:** Corregido en fase 2.

- **Avance:** La comparación se elige por el tipo de seguro: una carga compara la cuota y un contenedor los costos de contenedor, sea la cotización de carga, de contenedor o integral.
- **Dónde:** `seguros/seguros.service.ts:1431-1462` (líneas del código auditado, antes de corregir)
- **Problema:** Solo la cotización tipo 1 se compara por cuota. La integral (tipo 3) cae en la rama de contenedor y se compara contra costos de contenedor, aunque el seguro sea de carga.
- **Riesgo:** Una cotización integral usada en carga casi nunca coincide: se guarda `idCotizacionSeg = 0`.
- **Consecuencias:** Se pierde la relación y la cotización no pasa a procesada.
- **Solución recomendada:** Elegir la comparación por el tipo de solicitud del seguro, no solo por el tipo de cotización.
- **Cómo comprobarlo:** Aplicar en pruebas una cotización integral a un seguro de carga con la misma cuota.

### VAL-06 · P2 · RFC, correo y tipos de texto sin validar de forma uniforme

**Estado:** Confirmado en código. **Categoría:** VALIDATION. **Plan:** Fase 4. **Situación:** Corregido en fase 4.

- **Avance:** @EsRfc() valida el formato del SAT en el alta y la edición de clientes y en el alta de beneficiarios; @CorreoNormalizado() quita espacios, pasa a minúsculas y valida el correo sin provocar error 500 si llega un número. La web revisa el mismo formato de RFC. El RFC de la empresa sigue con la validación de longitud. Antes de publicar, ejecutar backend/sql/fase4/01_rfc_diagnostico.sql (solo lectura).
- **Dónde:** `clientes/dto`; `beneficiarios/dto`; `auth/dto/login-auth.dto.ts`; `cotizaciones/dto`; `frontend/…/catalogos/clientes/components/form-cliente.tsx` (líneas del código auditado, antes de corregir)
- **Problema:** El RFC solo se valida por longitud y el correo del cliente no usa `@IsEmail`. Varios DTO hacen `value.toLowerCase()` sin comprobar que sea texto.
- **Riesgo:** Facturas rechazadas por RFC mal escrito, correos que no llegan y error 500 si llega un número donde se espera texto.
- **Consecuencias:** Retrabajo del usuario y mensajes poco claros.
- **Solución recomendada:** Decoradores propios `@EsRfc()` y `@CorreoNormalizado()`, compartidos por todos los DTO.
- **Cómo comprobarlo:** Enviar `correoU: 123` a `/api/auth/login` y un RFC con símbolos al alta de cliente.

El detalle de los hallazgos `ARQ` está en [02_ARQUITECTURA_ACTUAL.md](02_ARQUITECTURA_ACTUAL.md).
