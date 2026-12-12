# 14. Backlog de correcciones

**73 hallazgos:** 7 P0, 26 P1, 31 P2 y 9 P3. La columna Situación indica lo corregido en las fases 0 a 5; falta publicarlo en producción. Lo demás espera autorización. El detalle de lo hecho está en [17_EJECUCION_FASES_0_Y_1.md](17_EJECUCION_FASES_0_Y_1.md), [18_EJECUCION_FASE_2.md](18_EJECUCION_FASE_2.md), [19_EJECUCION_FASE_3.md](19_EJECUCION_FASE_3.md) [20_EJECUCION_FASE_4.md](20_EJECUCION_FASE_4.md) y [21_EJECUCION_FASE_5.md](21_EJECUCION_FASE_5.md). Los identificadores son los mismos en todos los documentos.

| Prioridad | Significado |
|---|---|
| P0 | Vulnerabilidad grave, pérdida de información o riesgo inmediato |
| P1 | Afecta dinero, seguridad o estabilidad, pero requiere una condición adicional |
| P2 | Debe corregirse; tiene una mitigación o su impacto es parcial |
| P3 | Mejora de mantenimiento |

| Evidencia | Significado |
|---|---|
| Confirmado en código | Se siguió el recorrido completo en el repositorio. No implica que se haya explotado en vivo |
| Riesgo potencial | La condición existe, pero no se observó el efecto |
| Pendiente de verificación | Depende de producción o de un proveedor |

## Resumen por categoría

| Categoría | P0 | P1 | P2 | P3 | Total |
|---|---|---|---|---|---|
| Seguridad (SECURITY) | 6 | 7 | 8 | 2 | 23 |
| Base de datos e integridad (DATABASE) | 1 | 7 | 5 | 0 | 13 |
| Validaciones (VALIDATION) | 0 | 4 | 3 | 0 | 7 |
| Manejo de errores (ERROR_HANDLING) | 0 | 2 | 3 | 0 | 5 |
| Rendimiento (PERFORMANCE) | 0 | 2 | 4 | 1 | 7 |
| Memoria (MEMORY) | 0 | 0 | 0 | 2 | 2 |
| Arquitectura (ARCHITECTURE) | 0 | 0 | 2 | 4 | 6 |
| Pruebas (TESTING) | 0 | 1 | 0 | 0 | 1 |
| Infraestructura (INFRASTRUCTURE) | 0 | 2 | 4 | 0 | 6 |
| Preparación móvil (MOBILE_READINESS) | 0 | 1 | 2 | 0 | 3 |
| **Total** | **7** | **26** | **31** | **9** | **73** |

## Índice

### P0

| ID | Prioridad | Hallazgo | Evidencia | Plan | Situación |
|---|---|---|---|---|---|
| BD-01 | P0 | Editar un seguro ya certificado borra su vínculo con Safelink | Confirmado en código | Fase 1 | **Corregido** |
| SEG-01 | P0 | Cualquier sesión puede crear un usuario administrador | Confirmado en código | Fase 1 | **Corregido** |
| SEG-03 | P0 | El secreto que firma las sesiones está en el historial de git | Confirmado en código | Fase 1 | Pendiente en el servidor |
| SEG-04 | P0 | Un usuario del cliente puede leer la información de todos los clientes | Confirmado en código | Fase 1 | **Corregido** |
| SEG-05 | P0 | Un usuario del cliente puede modificar datos de otros clientes y de la empresa | Confirmado en código | Fase 1 | **Corregido** |
| SEG-06 | P0 | El servidor acepta del navegador el precio y el estatus del seguro | Confirmado en código | Fase 1 | **Corregido** |
| SEG-07 | P0 | Un usuario del cliente puede timbrar, cancelar y marcar facturas como pagadas | Confirmado en código | Fase 1 | **Corregido** |

### P1

| ID | Prioridad | Hallazgo | Evidencia | Plan | Situación |
|---|---|---|---|---|---|
| BD-02 | P1 | Eliminación física de seguros sin revisar estatus ni factura | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| BD-03 | P1 | Se puede timbrar dos veces o con cliente equivocado | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| BD-04 | P1 | Cancelar un complemento de pago no restaura el saldo | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| BD-05 | P1 | Operaciones de varios pasos sin transacción | Confirmado en código | Fase 2 | Parcial |
| BD-06 | P1 | Cambiar el domicilio predeterminado afecta a todos los clientes | Confirmado en código | Fase 1 | **Corregido** |
| BD-07 | P1 | Carga con dos remolques: el segundo contenedor copia datos del primero | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| BD-08 | P1 | El esquema se sincroniza solo al arrancar | Confirmado en código | Fase 3 | Parcial |
| ERR-03 | P1 | Llamadas a Safelink y SICOFI sin tiempo límite | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| ERR-04 | P1 | Dos llaves de Safelink distintas dentro del mismo flujo | Pendiente de verificación | Fase 1 | Pendiente en el servidor |
| INF-01 | P1 | La infraestructura de producción no está documentada ni versionada | Pendiente de verificación | Fase 3 | Parcial |
| INF-02 | P1 | No hay evidencia de respaldos ni de restauración probada | Pendiente de verificación | Fase 1 | Pendiente en el servidor |
| MOV-01 | P1 | La autenticación actual no sirve para una app móvil | Confirmado en código | Fase 6 | Pendiente |
| PRU-01 | P1 | Casi no hay pruebas automáticas | Confirmado en código | Fase 1 | **Corregido en fase 1** |
| REN-01 | P1 | El catálogo completo de códigos postales se descarga al abrir formularios | Confirmado en código | Fase 4 | **Corregido en fase 4** |
| REN-02 | P1 | Listados sin paginación ni filtro en el servidor | Confirmado en código | Fase 4 | **Corregido en fase 4; falta probar en el navegador** |
| SEG-02 | P1 | El módulo de usuarios no valida jerarquía de perfiles | Confirmado en código | Fase 1 | **Corregido** |
| SEG-08 | P1 | Token de SICOFI expuesto a cualquier sesión | Confirmado en código | Fase 1 | **Corregido** |
| SEG-09 | P1 | Contraseñas de Safelink guardadas en texto plano | Confirmado en código | Fase 2 | Aceptado sin cambios |
| SEG-10 | P1 | Sin límite de intentos en inicio de sesión y recuperación | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| SEG-11 | P1 | Carga de imágenes y PDF del inicio sin validar contenido | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| SEG-12 | P1 | Dependencias con vulnerabilidades publicadas | Confirmado en código | Fase 2 | Parcial |
| SEG-23 | P1 | Credenciales de producción comentadas en un .env de desarrollo | Confirmado en código | Fase 1 | Parcial |
| VAL-01 | P1 | Las reglas de captura de un seguro solo existen en el navegador | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| VAL-02 | P1 | Los arreglos recibidos por el API no se validan | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| VAL-03 | P1 | Al editar una carga, "viaje redondo" aparece siempre activado | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| VAL-07 | P1 | Certificar no comprueba el estatus del seguro | Confirmado en código | Fase 2 | **Corregido en fase 2** |

### P2

| ID | Prioridad | Hallazgo | Evidencia | Plan | Situación |
|---|---|---|---|---|---|
| ARQ-01 | P2 | API sin versión ni documentación de contrato | Confirmado en código | Fase 4 | **Corregido en fase 4** |
| ARQ-02 | P2 | Archivos demasiado grandes con varias responsabilidades | Confirmado en código | Fase 5 | Pendiente: se divide al modificar cada archivo |
| BD-09 | P2 | Sin llaves foráneas ni relaciones | Confirmado en código | Fase 3 | Pendiente de diagnóstico |
| BD-10 | P2 | Faltan índices en columnas consultadas con frecuencia | Confirmado en código | Fase 3 | Preparado |
| BD-11 | P2 | Importes guardados en punto flotante | Confirmado en código | Fase 3 | Pendiente de diagnóstico |
| BD-12 | P2 | Folio de cotización calculado con el último id | Confirmado en código | Fase 2 | **Corregido en fase 2; índice listo en fase 3** |
| BD-13 | P2 | Esquema local distinto de las entidades y tablas sin uso | Confirmado en código | Fase 3 | Parcial |
| ERR-01 | P2 | Sin formato único de respuestas y errores | Confirmado en código | Fase 4 | **Corregido en fase 4** |
| ERR-02 | P2 | Correos reportados como enviados aunque el proveedor los rechace | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| ERR-05 | P2 | Enviar dos veces una solicitud a Safelink puede duplicar el borrador | Confirmado en código | Fase 2 | Parcial |
| INF-03 | P2 | Cambios directos a main sin revisión ni verificación automática | Confirmado en código | Fase 3 | Parcial |
| INF-04 | P2 | Sin punto de salud, métricas ni alertas | Confirmado en código | Fase 3 | Parcial |
| INF-05 | P2 | Configuración sin validar al arrancar | Confirmado en código | Fase 3 | **Corregido en fase 3** |
| INF-06 | P2 | Archivos guardados en el disco del servidor y `uploads` sin excluir de git | Confirmado en código | Fase 3 | Parcial |
| MOV-02 | P2 | Crear, timbrar y pagar no admiten reintento seguro | Confirmado en código | Fase 6 | Pendiente |
| MOV-03 | P2 | Las respuestas mezclan formatos de fecha, número y booleano | Confirmado en código | Fase 6 | Pendiente |
| REN-03 | P2 | Páginas pesadas sin carga diferida | Confirmado en código | Fase 4 | **Corregido en fase 4** |
| REN-04 | P2 | Stores de Zustand consumidos completos | Confirmado en código | Fase 5 | **Corregido en fase 5** |
| REN-05 | P2 | Un solo indicador de carga para todas las peticiones | Confirmado en código | Fase 4 | **Corregido en fase 4** |
| REN-06 | P2 | Inicio de sesión en Safelink en cada operación | Confirmado en código | Fase 4 | **Corregido en fase 4** |
| SEG-13 | P2 | Operaciones que modifican datos expuestas con GET | Confirmado en código | Fase 4 | Parcial |
| SEG-14 | P2 | Cambiar la contraseña o cerrar sesión no invalida los tokens emitidos | Confirmado en código | Fase 2 | Parcial |
| SEG-15 | P2 | La IP de la bitácora se puede falsificar | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| SEG-16 | P2 | Datos del usuario insertados sin escapar en el correo a personal SAC | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| SEG-17 | P2 | Contraseña inicial enviada por correo en texto plano | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| SEG-18 | P2 | El secreto de sesión también vive en el frontend | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| SEG-19 | P2 | Encabezados de seguridad del frontend no configurados en el repositorio | Pendiente de verificación | Fase 3 | **Corregido en fase 3** |
| SEG-20 | P2 | Mensajes de error de terceros devueltos al usuario | Confirmado en código | Fase 4 | **Corregido en fase 4** |
| VAL-04 | P2 | El IVA de las cotizaciones está fijo en 16 % | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| VAL-05 | P2 | Las cotizaciones integrales se comparan mal al aplicarlas a una carga | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| VAL-06 | P2 | RFC, correo y tipos de texto sin validar de forma uniforme | Confirmado en código | Fase 4 | **Corregido en fase 4** |

### P3

| ID | Prioridad | Hallazgo | Evidencia | Plan | Situación |
|---|---|---|---|---|---|
| ARQ-03 | P3 | Acceso al API repetido en cada store | Confirmado en código | Fase 5 | Parcial |
| ARQ-04 | P3 | Restos de plantilla y código sin uso | Confirmado en código | Fase 5 | Parcial |
| ARQ-05 | P3 | Tipado débil y formato inconsistente en el backend | Confirmado en código | Fase 5 | Pendiente: requiere un commit aislado |
| ARQ-06 | P3 | Datos de empresa permanecen en el navegador tras cerrar sesión | Confirmado en código | Fase 5 | **Corregido en fase 5** |
| MEM-01 | P3 | Consumo de memoria por catálogos retenidos | Riesgo potencial | Fase 5 | **Corregido en fase 5** |
| MEM-02 | P3 | Casi ninguna petición se cancela al salir de la pantalla | Confirmado en código | Fase 5 | **Corregido en fase 5** |
| REN-07 | P3 | Íconos descargados de un servicio externo | Confirmado en código | Fase 5 | **Corregido en fase 5** |
| SEG-21 | P3 | Consultas SQL con valores interpolados | Confirmado en código | Fase 5 | **Corregido en fase 5** |
| SEG-22 | P3 | Detalles menores de autenticación | Confirmado en código | Fase 5 | **Corregido en fase 5** |

## P0: 7 hallazgos

### BD-01 · Editar un seguro ya certificado borra su vínculo con Safelink

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P0 · DATABASE |
| Evidencia | Confirmado en código |
| Archivos | `seguros/seguros.service.ts:935-1300 (asignación en 1262-1281)`; `frontend/…/seguros/page.tsx (botón Editar)` (líneas del código auditado, antes de corregir) |
| Descripción | `PATCH /api/seguros/:id` solo llama a Safelink si el estatus es 1. En los demás casos guarda `null` en `idSeguroSafelinkSeg`, `numOperacionSafelinkSeg`, `numSeguridadSafelinkSeg` y los importes del proveedor. No valida estatus y el botón Editar siempre está activo para SAC. |
| Riesgo | Corregir un dato simple en un seguro certificado, facturado o pagado elimina su número de operación, su liga al certificado y sus costos. |
| Solución | Rechazar con 409 la edición en estatus 2 o mayor, o permitir solo una lista de campos sin efecto en la póliza. Nunca escribir `null` si no hubo respuesta nueva de Safelink. Deshabilitar el botón en pantalla. |
| Dependencias | Definir qué campos son editables después de certificar |
| Criterio de aceptación | Ningún camino deja en `null` esos campos en estatus 2 o mayor; prueba automática por estatus. |
| Plan | Fase 1 |
| Situación | Corregido: Desde estatus 2 responde 409 sin llamar a Safelink; un dato que Safelink no regrese ya no se borra. Desde certificado solo se corrigen vehículo, chofer y segundo beneficiario, que no van a Safelink ni al cálculo. |

### SEG-01 · Cualquier sesión puede crear un usuario administrador

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P0 · SECURITY |
| Evidencia | Confirmado en código |
| Archivos | `auth/auth.controller.ts:23-27`; `auth/auth.service.ts:38-61`; `auth/dto/register-auth.dto.ts` (líneas del código auditado, antes de corregir) |
| Descripción | `POST /api/auth/register` solo exige `JwtAuthGuard`. El cuerpo acepta `idPerfilU` y el servicio lo guarda sin comparar el perfil de quien llama. |
| Riesgo | Un usuario del cliente (perfil 3) puede crear una cuenta con `idPerfilU: 1` y entrar con ella. |
| Solución | Retirar el endpoint (el frontend usa `POST /api/usuarios`). Si algo externo lo necesita, protegerlo con `PermisoGuard` y la regla de jerarquía de SEG-02. |
| Dependencias | Ninguna |
| Criterio de aceptación | La petición con perfiles 2 y 3 responde 403/404, no se crea ninguna fila en `usuarios` y hay una prueba automática. |
| Plan | Fase 1 |
| Situación | Corregido: Se retiraron la ruta, el servicio y el DTO. Las altas solo se hacen en el módulo de usuarios. |

### SEG-03 · El secreto que firma las sesiones está en el historial de git

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P0 · SECURITY |
| Evidencia | Confirmado en código |
| Archivos | frontend/.env en los commits 0ed0c4d, 8a97e4c y e5edea3 (retirado en 9bb0eb1); [auth/jwt.constants.ts](../../backend/src/auth/jwt.constants.ts); [frontend/src/middleware.ts:26](../../frontend/src/middleware.ts#L26) |
| Descripción | `SECRET_JWT` se versionó dentro de `frontend/.env` y sigue en el historial. Se comparó, sin mostrarlo, con el `.env` local actual: es el mismo valor. |
| Riesgo | Quien tenga el repositorio o una copia puede firmar un token válido para cualquier usuario activo, si producción usa ese valor. |
| Solución | Generar un secreto nuevo por ambiente y cambiarlo a la vez en backend y frontend (cerrará todas las sesiones). Revisar el resto de valores del archivo versionado. Reescribir el historial es opcional; rotar no lo es. |
| Dependencias | Ventana breve de mantenimiento |
| Criterio de aceptación | Secreto nuevo y distinto en cada ambiente; tokens anteriores rechazados. |
| Plan | Fase 1 |
| Situación | Pendiente en el servidor: Rotar el secreto requiere cambiarlo a la vez en backend y frontend de producción. Pasos en el documento 17. |

### SEG-04 · Un usuario del cliente puede leer la información de todos los clientes

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P0 · SECURITY |
| Evidencia | Confirmado en código |
| Archivos | `seguros/seguros.controller.ts:29`; `facturas/facturas.controller.ts:113`; `cotizaciones/cotizaciones.controller.ts:26,31,36`; `clientes/clientes.controller.ts:19,24,29,34`; `beneficiarios/beneficiarios.controller.ts:59,64`; `domicilio-cliente/domicilio-cliente.controller.ts:18`; `usuarios/usuarios.controller.ts:49`; `dashboard/dashboard.controller.ts:11-61` (líneas del código auditado, antes de corregir) |
| Descripción | Los listados generales solo piden sesión. Otros reciben de la URL el id de usuario, cliente o cliente base y no comprueban que pertenezca a quien llama. La separación por cliente depende de qué endpoint elige la pantalla. |
| Riesgo | Con una sesión de perfil 3 y las herramientas del navegador se obtienen seguros, facturas, cotizaciones, RFC, correos, domicilios, cuotas y costos de otros clientes, y las cuentas de usuario del sistema. |
| Solución | Para perfil 3, el servidor debe filtrar siempre por el `idEmpresaU` del usuario de la sesión. Donde el listado es de uso interno, responder 403. Extender `AccesoClienteGuard` a `cliente` y `beneficiario`. |
| Dependencias | Ninguna |
| Criterio de aceptación | Prueba automática por endpoint: perfil 3 solo recibe registros de su cliente base o un 403. |
| Plan | Fase 1 |
| Situación | Corregido: Los listados generales y el dashboard son solo para personal. `GET /clientes/:id` y `GET /beneficiarios/:id` usan el usuario de la sesión cuando es perfil 3. |

### SEG-05 · Un usuario del cliente puede modificar datos de otros clientes y de la empresa

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P0 · SECURITY |
| Evidencia | Confirmado en código |
| Archivos | `clientes/clientes.service.ts:91-135,137-161,163`; `beneficiarios/beneficiarios.service.ts:185,222,288`; `empresa/empresa.controller.ts:18`; `home/home.controller.ts:16,53,99,105`; `CRUD de catálogos y asignaciones (ver 09_INVENTARIO_API.md)` (líneas del código auditado, antes de corregir) |
| Descripción | Las escrituras de clientes, beneficiarios, domicilios, asignaciones, empresa, inicio y catálogos solo exigen sesión. Además, `clientes.update` reasigna el cliente editado al cliente base del usuario de perfil 3 que lo edita. |
| Riesgo | Un usuario externo puede cambiar cuotas y costos mínimos, bloquear clientes, apropiarse de un cliente ajeno o alterar los datos fiscales y el IVA de la empresa. |
| Solución | Validar propiedad en clientes, beneficiarios y domicilios para perfil 3. Restringir a personal SAC empresa, inicio, bloqueo, comisionistas, distribuidores y catálogos. |
| Dependencias | Confirmar qué campos puede editar el perfil 3 en sus propios clientes |
| Criterio de aceptación | Las tres peticiones responden 403 y el perfil 3 conserva las funciones que hoy ve en pantalla. |
| Plan | Fase 1 |
| Situación | Corregido: Los catálogos, la empresa y el inicio solo los modifica el personal. El perfil 3 conserva sus clientes, domicilios y beneficiarios, con validación de propiedad. Ve las cuotas, los costos, los distribuidores y los comisionistas de sus clientes, pero solo el personal los cambia. |

### SEG-06 · El servidor acepta del navegador el precio y el estatus del seguro

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P0 · SECURITY |
| Evidencia | Confirmado en código |
| Archivos | `seguros/seguros.service.ts:1415-1491`; `seguros/dto (SaveCalculoDto)`; `seguros/seguros.controller.ts:218`; `frontend/…/seguros/components/form-certificado-mercancia-safe.tsx`; `frontend/…/seguros/components/form-certificado-contenedor-safe.tsx` (líneas del código auditado, antes de corregir) |
| Descripción | `PATCH /api/seguros/save-calculos/:id` copia con `Object.assign` subtotal, IVA, total, cuota e `idEstatusSeg`. No los recalcula, no revisa el estatus previo ni si ya hay factura, y no bloquea al perfil 3. Solo se valida el costo del monitoreo satelital. |
| Riesgo | Se puede fijar cualquier importe en un seguro, incluso facturado, o saltar a "pagado". Un usuario del cliente puede hacerlo con los seguros de su cliente base. |
| Solución | Calcular en el servidor con cuota, cotización, costos mínimos e IVA de empresa, y recibir solo la cuota o cotización elegida. Permitirlo en estatus 2 (y 3 sin factura), únicamente a personal SAC. El servidor asigna el estatus. |
| Dependencias | PRU-01: casos reales del cálculo actual |
| Criterio de aceptación | El servidor ignora o rechaza importes y estatus enviados; el resultado coincide al centavo con el cálculo actual en los casos acordados. |
| Plan | Fase 1 |
| Situación | Corregido: El servidor calcula importes, IVA, cuota mínima y estatus con la fórmula de la pantalla. Solo recibe lo capturado y el total mostrado, para compararlo. |

### SEG-07 · Un usuario del cliente puede timbrar, cancelar y marcar facturas como pagadas

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P0 · SECURITY |
| Evidencia | Confirmado en código |
| Archivos | `facturas/facturas.controller.ts:29,35,60,66,83`; `facturas/facturas.service.ts:240,330,488,826,924`; `frontend/…/facturas/page.tsx:286,317,582` (líneas del código auditado, antes de corregir) |
| Descripción | `AccesoClienteGuard` comprueba, a lo sumo, que la factura sea de su cliente; no que el perfil pueda ejecutar la operación. `POST /facturas`, `/facturas/seguros` y `/facturas/complemento-pago` ni siquiera validan propiedad. La pantalla oculta los botones; el API no los bloquea. |
| Riesgo | Un cliente puede marcar como pagada su propia deuda, cancelar un CFDI ante el SAT o timbrar a nombre de otro cliente. |
| Solución | Bloquear perfil 3 en el servidor, como ya se hace en `solicitud-libre`. Aplicar una sola regla reutilizable a timbrar, complemento, cancelar, PUE y eliminar. |
| Dependencias | Ninguna |
| Criterio de aceptación | Responden 403 para perfil 3 y siguen funcionando para SAC. |
| Plan | Fase 1 |
| Situación | Corregido: Timbrar, cancelar, aplicar pagos, marcar como pagada, eliminar y solicitar facturas son solo para personal. |

## P1: 26 hallazgos

### BD-06 · Cambiar el domicilio predeterminado afecta a todos los clientes

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P1 · DATABASE |
| Evidencia | Confirmado en código |
| Archivos | `domicilio-cliente/domicilio-cliente.service.ts:49-57` (líneas del código auditado, antes de corregir) |
| Descripción | Al editar un domicilio como predeterminado se quita la marca a todos los demás domicilios de la tabla, sin filtrar por cliente y sin `await`. El alta sí filtra por cliente (líneas 19-24). |
| Riesgo | Con una sola edición, el resto de los clientes se queda sin domicilio predeterminado. |
| Solución | Agregar `idClienteDC` al criterio y esperar la operación, en transacción. |
| Dependencias | Ninguna |
| Criterio de aceptación | Solo cambian domicilios del mismo cliente. |
| Plan | Fase 1 |
| Situación | Corregido: Solo se desmarcan los domicilios del mismo cliente, dentro de una transacción. |

### ERR-04 · Dos llaves de Safelink distintas dentro del mismo flujo

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P1 · ERROR_HANDLING |
| Evidencia | Pendiente de verificación |
| Archivos | [seguros/seguros.service.ts:201,256,311,761,1083,1223](../../backend/src/seguros/seguros.service.ts#L201) (API_KEY_PRUEBAS_SAFELINK); [seguros/seguros.service.ts:1844](../../backend/src/seguros/seguros.service.ts#L1844) (API_KEY_SAFELINK) |
| Descripción | Crear y actualizar borradores usa la llave "de pruebas"; enviar una solicitud del cliente y certificar usan la normal. |
| Riesgo | Si la llave de pruebas apunta a otro ambiente, algunos borradores no existirían en el real. |
| Solución | Confirmarlo con Safelink y dejar una sola variable por ambiente. |
| Dependencias | Acceso a la configuración de producción |
| Criterio de aceptación | Una sola llave por ambiente, documentada. |
| Plan | Fase 1 |
| Situación | Pendiente en el servidor: Requiere comparar las llaves de producción. Comando en el documento 17. |

### INF-02 · No hay evidencia de respaldos ni de restauración probada

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P1 · INFRASTRUCTURE |
| Evidencia | Pendiente de verificación |
| Archivos | Sin scripts ni documentación de respaldo en el repositorio; [app.module.ts:67](../../backend/src/app.module.ts#L67) |
| Descripción | No se sabe si existen copias de la BD, de `storage/constancias-fiscales` y de `uploads`. |
| Riesgo | Con la sincronización automática y los borrados físicos, un error sería irreversible. |
| Solución | Respaldo diario cifrado fuera del servidor, copia previa a cada despliegue y restauración de prueba mensual. Incluir archivos, no solo la BD. |
| Dependencias | Acceso al servidor |
| Criterio de aceptación | Restauración documentada con su duración. |
| Plan | Fase 1 |
| Situación | Pendiente en el servidor: Requiere acceso al servidor. Pasos en el documento 17. |

### PRU-01 · Casi no hay pruebas automáticas

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P1 · TESTING |
| Evidencia | Confirmado en código |
| Archivos | `seguros/utils/terminos-condiciones.spec.ts (única suite, 18 pruebas)`; `backend/test/app.e2e-spec.ts (plantilla, prueba una ruta que no existe)`; `frontend: sin pruebas` (líneas del código auditado, antes de corregir) |
| Descripción | Solo está cubierta la selección de términos y condiciones. No hay pruebas de permisos, cálculo, facturación, saldos ni comisiones. |
| Riesgo | Cada corrección de este backlog puede romper algo sin aviso. |
| Solución | Empezar por pruebas que fijen el comportamiento actual: matriz de permisos, cálculo del precio, estatus, saldos y comisiones, con Safelink y SICOFI simulados y una BD exclusiva de pruebas. |
| Dependencias | BD de pruebas aislada |
| Criterio de aceptación | Cada P0 y P1 corregido tiene una prueba que falla sin la corrección. |
| Plan | Fase 1 |
| Situación | Corregido en fase 1: Matriz de acceso, cálculo y datos de Safelink con pruebas automáticas. En la fase 2 se agregaron facturación y saldos, envío, certificación y eliminación de seguros, folios y correos. Comisiones sigue pendiente. |

### SEG-02 · El módulo de usuarios no valida jerarquía de perfiles

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P1 · SECURITY |
| Evidencia | Confirmado en código |
| Archivos | `usuarios/usuarios.service.ts:21-78`; `usuarios/usuarios.controller.ts:23,69,87`; `frontend/…/configuracion/usuarios/page.tsx:106`; `frontend/…/configuracion/usuarios/components/form-usuario.tsx:291` (líneas del código auditado, antes de corregir) |
| Descripción | Quien tenga el permiso `/configuracion/usuarios` (PERSONAL SAC lo tiene por defecto) puede mandar cualquier `idPerfilU` y cambiar la contraseña de cualquier usuario. Solo la pantalla oculta esas acciones sobre administradores. |
| Riesgo | Personal interno puede ascenderse a administrador o tomar la cuenta de uno. |
| Solución | En `create`, `update` y `remove`: rechazar con 403 si quien llama no es perfil 1 y el usuario destino, o el perfil solicitado, es 1. Impedir además que alguien cambie su propio perfil. |
| Dependencias | Ninguna |
| Criterio de aceptación | Ambas peticiones responden 403 y la gestión de perfiles 2 y 3 sigue funcionando. |
| Plan | Fase 1 |
| Situación | Corregido: Solo un administrador crea, edita, desactiva o nombra administradores, y nadie cambia su propio perfil. PERSONAL SAC sigue gestionando los perfiles 2 y 3. |

### SEG-08 · Token de SICOFI expuesto a cualquier sesión

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P1 · SECURITY |
| Evidencia | Confirmado en código |
| Archivos | `proceso/proceso.controller.ts:12`; `proceso/proceso.service.ts:13-15`; `proceso/entities/proceso.entity.ts` (líneas del código auditado, antes de corregir) |
| Descripción | `GET /api/proceso/:id` devuelve la fila completa, con `tokenSicofi`. El frontend no lo usa. |
| Riesgo | Cualquier usuario puede obtener el token del proveedor de timbrado mientras esté vigente. |
| Solución | Quitar la ruta y conservar el uso interno. |
| Dependencias | Ninguna |
| Criterio de aceptación | La ruta responde 404 y el timbrado sigue funcionando. |
| Plan | Fase 1 |
| Situación | Corregido: Se retiró la ruta. La tabla se conserva porque la usa el servicio de SICOFI. |

### SEG-23 · Credenciales de producción comentadas en un .env de desarrollo

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P1 · SECURITY |
| Evidencia | Confirmado en código |
| Archivos | backend/.env local (no versionado) |
| Descripción | El archivo local contiene credenciales de producción comentadas. No se leyó ni se reproduce ningún valor en estos documentos. |
| Riesgo | Un equipo perdido o comprometido expone producción. Descomentarlas por error conectaría el backend local a la BD real, con la sincronización de esquema activa. |
| Solución | Quitar esos valores del equipo, guardarlos en un gestor de contraseñas y crear un `.env.example` sin valores. |
| Dependencias | Ninguna |
| Criterio de aceptación | Ningún equipo de desarrollo guarda credenciales de producción en texto. |
| Plan | Fase 1 |
| Situación | Parcial: Se crearon los `.env.example`. Falta que retires los valores comentados del `.env` local. |

### BD-02 · Eliminación física de seguros sin revisar estatus ni factura

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P1 · DATABASE |
| Evidencia | Confirmado en código |
| Archivos | `seguros/seguros.service.ts:1764-1782`; `seguros/seguros.controller.ts:225`; `frontend/…/seguros/page.tsx:675` (líneas del código auditado, antes de corregir) |
| Descripción | La pantalla solo permite borrar en estatus 0, pero el API ejecuta `DELETE FROM seguros` en cualquier estatus, también para el perfil 3 con seguros de su cliente. |
| Riesgo | Se puede borrar un seguro certificado, facturado o pagado. |
| Solución | Permitir solo estatus 0 y sin factura, con 409 en otro caso. Valorar baja lógica. |
| Dependencias | Ninguna |
| Criterio de aceptación | Responde 409 y la fila permanece. |
| Plan | Fase 2 |
| Situación | Corregido en fase 2: El perfil 3 ya no puede eliminar. Para el personal, el borrado lleva la condición en el mismo DELETE: solo una solicitud (estatus 0) sin factura; si no, 409. |

### BD-03 · Se puede timbrar dos veces o con cliente equivocado

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P1 · DATABASE |
| Evidencia | Confirmado en código |
| Archivos | `facturas/facturas.service.ts:330-378`; `facturas/facturas.service.ts:240-325`; `facturas/facturas.service.ts:779-823` (líneas del código auditado, antes de corregir) |
| Descripción | `createFacturaSeguros` no revisa `idEstatusSeg` ni `idFacturaSeg` y toma el cliente del cuerpo. `solicitarFactura` no valida estatus 3, facturas previas ni que todos los seguros sean del mismo cliente: queda el último. `create` valida estatus, pero sin bloqueo entre dos peticiones simultáneas. |
| Riesgo | Doble clic, reintento o dos usuarios a la vez pueden generar dos CFDI por el mismo seguro. |
| Solución | Leer dentro de una transacción con bloqueo de fila, validar estatus 3 e `idFacturaSeg = 0`, tomar el cliente del seguro y marcar "en proceso" antes de llamar a SICOFI. |
| Dependencias | BD-05 |
| Criterio de aceptación | Solo una termina; la otra responde 409. |
| Plan | Fase 2 |
| Situación | Corregido en fase 2: Timbrar bloquea la factura o el seguro: dos peticiones al mismo tiempo llegan una sola vez a SICOFI. Solo se timbra un seguro calculado y sin factura, y el cliente se toma del seguro. La solicitud de factura exige seguros calculados, sin factura y del mismo cliente. |

### BD-04 · Cancelar un complemento de pago no restaura el saldo

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P1 · DATABASE |
| Evidencia | Confirmado en código |
| Archivos | `facturas/facturas.service.ts:924-980`; `facturas/facturas.service.ts:826-853` (líneas del código auditado, antes de corregir) |
| Descripción | Se borran los pagos y la factura regresa a "pendiente", pero no se corrigen `abonadoF`, `restaF` ni el número de parcialidad. Al cancelar una factura PUE pagada tampoco se eliminan sus filas de `facturas_pagos`. |
| Riesgo | Factura pendiente con saldo cero o incorrecto. El complemento valida el saldo, así que no se podría volver a pagar. |
| Solución | Recalcular el saldo desde los pagos vigentes dentro de la misma transacción y definir qué pasa con los pagos de una PUE cancelada. |
| Dependencias | BD-05; decidir el tratamiento de PUE canceladas |
| Criterio de aceptación | El saldo siempre es total menos pagos vigentes; prueba automática con parcialidades. |
| Plan | Fase 2 |
| Situación | Corregido en fase 2: Cancelar un complemento borra sus pagos y recalcula abonado, saldo, parcialidad y estatus de cada factura y de sus seguros. Cancelar una PUE pagada borra su pago y sus seguros quedan en calculado y sin factura, para volver a facturarse. Una factura con complementos vigentes no se cancela: primero se cancelan los complementos (decisiones del 11/12/2026). |

### BD-05 · Operaciones de varios pasos sin transacción

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P1 · DATABASE |
| Evidencia | Confirmado en código |
| Archivos | [facturas/facturas.service.ts:513-695,849-939,1010-1104](../../backend/src/facturas/facturas.service.ts#L513); [seguros/seguros.service.ts:629-861,1472-1587](../../backend/src/seguros/seguros.service.ts#L629); [clientes/clientes.service.ts:31-67](../../backend/src/clientes/clientes.service.ts#L31); [beneficiarios/beneficiarios.service.ts](../../backend/src/beneficiarios/beneficiarios.service.ts) (create) |
| Descripción | Complemento de pago, PUE, solicitud, cancelación, alta de cliente con domicilio y alta de contenedores hacen varias escrituras independientes. |
| Riesgo | Un fallo intermedio deja datos a medias, por ejemplo un pago registrado y la factura sin actualizar. |
| Solución | Agrupar las escrituras en `manager.transaction`, como ya hacen comisiones, facturas libres y `eliminarSolicitud`. Las llamadas externas van fuera, con estado intermedio y conciliación. |
| Dependencias | Ninguna |
| Criterio de aceptación | Tras un fallo provocado no queda ningún cambio parcial. |
| Plan | Fase 2 |
| Situación | Parcial: Facturación (timbrado, complemento, PUE, solicitud y cancelación) y el alta de cliente con su domicilio ya son todo o nada. Faltan el alta de beneficiario y la de contenedores, que llaman a Safelink antes de guardar. |

### BD-07 · Carga con dos remolques: el segundo contenedor copia datos del primero

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P1 · DATABASE |
| Evidencia | Confirmado en código |
| Archivos | `seguros/seguros.service.ts:511-600` (líneas del código auditado, antes de corregir) |
| Descripción | En `createCarga` con doble remolque se guardan para el contenedor dos el número, tipo, tamaño y suma del contenedor uno, y el atributo se calcula con la suma uno. |
| Riesgo | El registro no identifica el segundo contenedor. |
| Solución | Usar los campos "Dos" en todo el bloque. |
| Dependencias | Safelink de pruebas |
| Criterio de aceptación | Cada contenedor conserva sus propios datos. |
| Plan | Fase 2 |
| Situación | Corregido en fase 2: El segundo remolque toma tipo, número, tamaño y suma del contenedor dos. Sin prueba automática: el alta de carga con dos remolques requiere el flujo completo de Safelink. |

### ERR-03 · Llamadas a Safelink y SICOFI sin tiempo límite

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P1 · ERROR_HANDLING |
| Evidencia | Confirmado en código |
| Archivos | `seguros/seguros.service.ts:76,187,242,297,646,743,975,1039,1179,1355,1577,1687,1743,1847,1873,1923`; `facturas/sicofi.service.ts:32,48,63,78,110`; `beneficiarios/beneficiarios.service.ts:83,265,312,403`; `utils/get-token-safelink.service.ts:42` (líneas del código auditado, antes de corregir) |
| Descripción | Solo `tipo-cambio.service` (8 s) y la búsqueda de mercancía (5 s) tienen límite. Axios espera sin límite por defecto. |
| Riesgo | Si el proveedor no responde, la petición queda abierta y el usuario reintenta. |
| Solución | Cliente Axios por proveedor con tiempo límite y sin reintento automático en operaciones que crean. Si vence en un timbrado, marcar "por conciliar" y consultar al proveedor antes de repetir. |
| Dependencias | BD-03 para la conciliación |
| Criterio de aceptación | La respuesta llega dentro del límite con un mensaje claro y sin duplicados. |
| Plan | Fase 2 |
| Situación | Corregido en fase 2: Todas las llamadas a Safelink y SICOFI tienen tiempo límite (TIEMPO_LIMITE_PROVEEDOR_MS, 60 s por omisión). Si se agota responde 504 y avisa que la operación pudo haberse realizado. |

### SEG-09 · Contraseñas de Safelink guardadas en texto plano

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P1 · SECURITY |
| Evidencia | Confirmado en código |
| Archivos | [usuarios/entities/usuarios.entity.ts](../../backend/src/usuarios/entities/usuarios.entity.ts) (contrasenaSafelinkU); [usuarios/usuarios.service.ts:137-149](../../backend/src/usuarios/usuarios.service.ts#L137); [utils/get-token-safelink.service.ts:61-73](../../backend/src/utils/get-token-safelink.service.ts#L61) |
| Descripción | La contraseña de Safelink de cada usuario se guarda y se lee sin cifrar. En la BD local, 6 de 8 usuarios tienen valor. |
| Riesgo | Un respaldo filtrado o un acceso de solo lectura a la BD entrega credenciales válidas de un tercero. |
| Solución | Cifrado reversible AES-256-GCM con la llave fuera de la BD, porque el sistema debe reutilizar el valor. Si Safelink ofrece cuenta de servicio o token por usuario, es preferible. |
| Dependencias | INF-02 (respaldo) y script de conversión autorizado |
| Criterio de aceptación | Ningún valor legible en la columna; crear y certificar seguros funciona. |
| Plan | Fase 2 |
| Situación | Aceptado sin cambios: Decisión del 11/12/2026: la contraseña de Safelink se queda como está, sin cifrar. Cifrarla exigía ampliar la columna (35 caracteres), un cambio de esquema. Se confirmó que no sale en ninguna respuesta del API ni en la bitácora. |

### SEG-10 · Sin límite de intentos en inicio de sesión y recuperación

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P1 · SECURITY |
| Evidencia | Confirmado en código |
| Archivos | `backend/package.json (sin @nestjs/throttler)`; `auth/auth.controller.ts:29`; `usuarios/recuperar-password.service.ts:33,46-60` (líneas del código auditado, antes de corregir) |
| Descripción | No hay límite por IP ni por cuenta. La recuperación espera 60 s por usuario, pero en memoria: se pierde al reiniciar y no se comparte entre instancias. |
| Riesgo | Prueba masiva de contraseñas y consumo de CPU con bcrypt. |
| Solución | `@nestjs/throttler` en rutas públicas, por IP y correo, con bloqueo temporal progresivo. |
| Dependencias | SEG-15 para confiar en la IP |
| Criterio de aceptación | A partir del límite definido se responde 429 y el acceso se recupera solo. |
| Plan | Fase 2 |
| Situación | Corregido en fase 2: Inicio de sesión: 10 intentos fallidos por correo y 30 por IP en 15 minutos; después responde 429 y avisa cuántos minutos esperar. Un inicio de sesión correcto limpia el contador del correo. La recuperación de contraseña permite 20 peticiones por IP en 15 minutos. El contador vive en memoria: se reinicia al reiniciar el backend y no se comparte entre varias instancias. |

### SEG-11 · Carga de imágenes y PDF del inicio sin validar contenido

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P1 · SECURITY |
| Evidencia | Confirmado en código |
| Archivos | `home/home.controller.ts:9-87` (líneas del código auditado, antes de corregir) |
| Descripción | El archivo se guarda en la carpeta pública antes de revisar la extensión. El `fileFilter` siempre acepta, no se revisan los primeros bytes y el nombre se arma con variables globales compartidas entre peticiones. |
| Riesgo | Cualquier sesión deja archivos arbitrarios en una carpeta pública; los rechazados no se borran. Dos cargas simultáneas pueden cruzar sus nombres. |
| Solución | Validar permiso, tipo y firma del archivo antes de escribir, generar el nombre por petición y borrar lo rechazado. El módulo de constancias ya guarda fuera de la carpeta pública y sirve de modelo. |
| Dependencias | SEG-05 |
| Criterio de aceptación | Solo se guardan imágenes y PDF reales, los rechazados no dejan rastro y `.PDF` en mayúsculas se acepta. |
| Plan | Fase 2 |
| Situación | Corregido en fase 2: El inicio revisa la extensión y la firma real del archivo (JPG, PNG o PDF), con tope de 6 MB. El nombre lo genera el servidor y no reemplaza archivos existentes. Si falla el registro en la base, el archivo se borra. |

### SEG-12 · Dependencias con vulnerabilidades publicadas

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P1 · SECURITY |
| Evidencia | Confirmado en código |
| Archivos | npm audit en backend: 50 (1 crítica, 11 altas, 38 moderadas); npm audit en frontend: 8 (1 crítica, 2 altas, 5 moderadas) |
| Descripción | La crítica es `cross-spawn`, transitiva. Entre las altas del backend están `multer`/`body-parser` (denegación de servicio), `follow-redirects`, la cadena de `puppeteer` y `exceljs` → `unzipper`. En el frontend, `follow-redirects` y `postcss`; `next` aparece como moderada. |
| Riesgo | La mayoría es de desarrollo o no se alcanza con datos externos. Las relevantes son las de carga de archivos y cuerpo de peticiones, expuestas en el API. |
| Solución | Actualizar por grupos dentro del rango actual, primero `@nestjs/platform-express`, `axios` y `next`. Evaluar `exceljs` aparte: su arreglo implica un cambio mayor y aquí solo se generan archivos, no se abren. |
| Dependencias | PRU-01 para detectar regresiones |
| Criterio de aceptación | Sin críticas ni altas en dependencias de producción, o excepción documentada. |
| Plan | Fase 2 |
| Situación | Parcial: Se aplicaron solo las actualizaciones compatibles (npm audit fix, sin cambios mayores). En producción, backend de 22 a 10 y frontend de 4 a 3. Las restantes requieren cambio mayor de exceljs, typeorm, i18next o next. Falta generar un PDF de cotización en el servidor, que usa su propio Chromium. |

### VAL-01 · Las reglas de captura de un seguro solo existen en el navegador

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P1 · VALIDATION |
| Evidencia | Confirmado en código |
| Archivos | `frontend/…/seguros/components/form-seguro-mercancia-safe.tsx:1736 (handleSubmit)`; `frontend/…/seguros/components/form-seguro-contenedor-safe.tsx`; `seguros/dto/create-seguros.dto.ts`; `seguros/dto/update-seguros.dto.ts` (líneas del código auditado, antes de corregir) |
| Descripción | Campos obligatorios por tipo de transporte, dígito verificador del contenedor, GPS y fechas se validan en pantalla. En los DTO casi todos los campos son `@IsOptional()` sin tipo. |
| Riesgo | Otro cliente del API, como la futura app, o una versión vieja de la pantalla puede crear seguros incompletos. |
| Solución | Llevar las reglas al servidor con DTO por tipo de solicitud y validación condicional. La pantalla conserva las suyas para dar respuesta inmediata. |
| Dependencias | PRU-01 |
| Criterio de aceptación | El API responde 400 con la lista de campos; los casos válidos actuales siguen pasando. |
| Plan | Fase 2 |
| Situación | Corregido en fase 2: El servidor revisa las mismas reglas de captura que las pantallas antes de llamar a Safelink: origen, destino, mercancía, valores, puertos en marítimo, destino del viaje redondo, GPS, número de contenedor con dígito verificador y cliente no bloqueado. Responde 400 con la lista de errores. En contenedores, si uno falla no se guarda ninguno. La edición revisa el seguro ya combinado con los cambios. |

### VAL-02 · Los arreglos recibidos por el API no se validan

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P1 · VALIDATION |
| Evidencia | Confirmado en código |
| Archivos | `seguros/seguros.controller.ts:166`; `facturas/facturas.controller.ts:66` (líneas del código auditado, antes de corregir) |
| Descripción | `@Body()` de tipo `CreateSegurosDto[]` y `FacturaAbonoDto[]`: TypeScript borra ese tipo al compilar, por lo que `ValidationPipe` no aplica los DTO. |
| Riesgo | Entran importes, ids o campos extra sin revisión, justo en alta de contenedores y complementos de pago. |
| Solución | Usar `new ParseArrayPipe({ items: … })` o un DTO contenedor con `@ValidateNested`. |
| Dependencias | Ninguna |
| Criterio de aceptación | Responde 400 sin llegar al servicio. |
| Plan | Fase 2 |
| Situación | Corregido en fase 2: El alta de contenedores y el complemento de pago validan cada elemento del arreglo con su DTO y las mismas reglas del resto del API. |

### VAL-03 · Al editar una carga, "viaje redondo" aparece siempre activado

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P1 · VALIDATION |
| Evidencia | Confirmado en código |
| Archivos | `frontend/…/seguros/components/form-seguro-mercancia-safe.tsx:303` (líneas del código auditado, antes de corregir) |
| Descripción | `useState(seguroMerToEdit?.isRedondoSeg \|\| true)` siempre vale `true`, aunque el seguro guardado sea sencillo. |
| Riesgo | Guardar sin revisar cambia el viaje a redondo. |
| Solución | Usar `?? true` y convertir 0/1 a booleano. Revisar el mismo patrón en otros campos. |
| Dependencias | Ninguna |
| Criterio de aceptación | La casilla refleja el valor guardado. |
| Plan | Fase 2 |
| Situación | Corregido en fase 2: Al editar una carga o un contenedor, "viaje redondo" toma el valor guardado. En un alta nueva sigue activado por omisión. |

### VAL-07 · Certificar no comprueba el estatus del seguro

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P1 · VALIDATION |
| Evidencia | Confirmado en código |
| Archivos | `seguros/seguros.service.ts:1319-1412`; `seguros/seguros.controller.ts:211` (líneas del código auditado, antes de corregir) |
| Descripción | `PATCH /api/seguros/certificar/:id` no revisa el estatus ni el perfil. Además toma del cuerpo, y no de la base de datos, la suma asegurada del contenedor y el tipo de cambio. |
| Riesgo | Si Safelink acepta la petición repetida, un seguro facturado o pagado regresa a estatus 2. El perfil 3 puede certificar sus solicitudes sin la revisión de SAC. No se verificó si Safelink rechaza una segunda certificación. |
| Solución | Exigir estatus 1 con bloqueo de fila, limitarlo a personal SAC y usar los datos guardados. |
| Dependencias | Ninguna |
| Criterio de aceptación | Responde 409 fuera del estatus 1 y 403 para perfil 3. |
| Plan | Fase 2 |
| Situación | Corregido en fase 2: Solo se certifica un borrador (estatus 1), con la fila bloqueada mientras Safelink responde; una segunda petición recibe 409. La suma asegurada y el tipo de cambio se toman del seguro guardado, no de la pantalla. |

### BD-08 · El esquema se sincroniza solo al arrancar

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P1 · DATABASE |
| Evidencia | Confirmado en código |
| Archivos | [app.module.ts:67](../../backend/src/app.module.ts#L67) |
| Descripción | `synchronize: true` es fijo, sin distinguir ambiente. No hay migraciones. |
| Riesgo | Renombrar o cambiar el tipo de un campo de entidad puede borrar la columna y sus datos en el siguiente arranque. |
| Solución | Mínimo, sin cambiar la decisión: respaldo automático antes de cada despliegue y revisión del SQL en un ambiente previo. Recomendado: `synchronize` por variable de ambiente, apagado en producción, y migraciones revisadas. |
| Dependencias | INF-02 |
| Criterio de aceptación | Ningún despliegue modifica producción sin respaldo y SQL revisado. |
| Plan | Fase 3 |
| Situación | Parcial: synchronize se controla con SINCRONIZAR_ESQUEMA (activo por omisión, como hasta ahora). Nuevo revisar-esquema: muestra sin ejecutarlo el SQL que el arranque aplicaría y marca lo que borra datos. Se confirmó en TypeORM que un cambio de tipo o longitud borra y recrea la columna. Se agregó TIPO_DB: con mariadb desaparecen 137 ALTER redundantes que hoy se repiten en cada arranque si el servidor es MariaDB. Falta decidir cuándo apagar synchronize en producción. |

### INF-01 · La infraestructura de producción no está documentada ni versionada

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P1 · INFRASTRUCTURE |
| Evidencia | Pendiente de verificación |
| Archivos | Sin Dockerfile, configuración de PM2, Nginx ni CI en el repositorio; [main.ts:9-9,9](../../backend/src/main.ts#L9) (comentarios sobre Nginx y PM2) |
| Descripción | Solo hay pistas en comentarios: Nginx delante de frontend y backend en `sacseguros.cloud`. No se pudo revisar TLS, puertos, límites, compresión ni usuario del proceso. |
| Riesgo | Recuperar el servidor depende de la memoria de una persona. |
| Solución | Versionar la configuración sin secretos y escribir una guía de instalación desde cero. |
| Dependencias | Acceso de lectura al servidor |
| Criterio de aceptación | Otra persona levanta el sistema solo con la guía. |
| Plan | Fase 3 |
| Situación | Parcial: Guía del servidor y ejemplos de Nginx y PM2 en docs/servidor, armados con lo que dice el código. Falta comparar con el servidor real (motor de base, Nginx, PM2, firewall, respaldos) y guardar ahí la configuración real. |

### REN-01 · El catálogo completo de códigos postales se descarga al abrir formularios

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P1 · PERFORMANCE |
| Evidencia | Confirmado en código |
| Archivos | `codigo-postal/codigo-postal.controller.ts:12`; `frontend/…/catalogos/clientes/components/form-cliente.tsx:449`; `frontend/…/catalogos/clientes/components/form-domicilio-cliente-c.tsx:243`; `frontend/…/catalogos/beneficiarios/components/form-beneficiario.tsx:538`; `frontend/…/configuracion/empresa/components/form-empresa.tsx:282` (líneas del código auditado, antes de corregir) |
| Descripción | Son 156,836 filas: unos 20.6 MB de JSON, unos 2 MB si el servidor comprime. Se guardan en tres stores distintos. |
| Riesgo | Cada apertura consume red, memoria del navegador y CPU del servidor. |
| Solución | `GET /api/codigo-postal/:cp` que regrese solo las colonias de ese código, con índice en la columna. |
| Dependencias | Ninguna |
| Criterio de aceptación | Menos de 20 KB por consulta y mismas opciones de colonia que hoy. |
| Plan | Fase 4 |
| Situación | Corregido en fase 4: GET /codigo-postal/buscar?q= regresa como máximo 100 códigos que empiezan con lo escrito (3 a 5 dígitos). Los 4 formularios buscan mientras se escribe, en lugar de descargar unas 157 mil filas. Cambio visible: la búsqueda es por inicio del código, antes era por contenido. Índice manual IDX_codigo_postal_codigo en 02_indices.sql. |

### REN-02 · Listados sin paginación ni filtro en el servidor

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P1 · PERFORMANCE |
| Evidencia | Confirmado en código |
| Archivos | [seguros/seguros.service.ts:881-890](../../backend/src/seguros/seguros.service.ts#L881); [facturas/facturas.service.ts:719-732](../../backend/src/facturas/facturas.service.ts#L719); [cotizaciones/cotizaciones.service.ts:227-241](../../backend/src/cotizaciones/cotizaciones.service.ts#L227); [clientes/clientes.service.ts:89-105](../../backend/src/clientes/clientes.service.ts#L89) |
| Descripción | Los listados regresan todas las filas y se filtran en el navegador. El de seguros trae unas 130 columnas y une más de 25 tablas. Tras cada acción se recarga completo. |
| Riesgo | El tiempo y el peso crecen con cada seguro. |
| Solución | Paginación y filtros en el servidor, con una lista de columnas reducida y el detalle aparte. |
| Dependencias | BD-10 y ERR-01 |
| Criterio de aceptación | Página de 25 filas en menos de 500 ms con 10,000 registros. |
| Plan | Fase 4 |
| Situación | Corregido en fase 4 (2026-12-11), falta probar en el navegador. Rutas /listado en seguros, facturas, cotizaciones y clientes: página, tamaño (máximo 100), texto, estatus y fechas; seguros además tipo y facturas origen. Mismo alcance por perfil que los listados anteriores. Las tablas de la web ya piden solo la página visible. Seguros usa columnas reducidas y pide el registro completo (detalles/:id) al editar, ver la vista previa, mandar el correo, certificar o abrir el aviso de monitoreo; clientes y cotizaciones traen el registro completo en la fila porque son pocas columnas. Las tarjetas de cotizaciones usan GET /cotizaciones/resumen-estatus. Ya no se ordena por columna. |

### MOV-01 · La autenticación actual no sirve para una app móvil

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P1 · MOBILE_READINESS |
| Evidencia | Confirmado en código |
| Archivos | [auth/jwt-auth.guard.ts:9-13](../../backend/src/auth/jwt-auth.guard.ts#L9); [auth/jwt.strategy.ts:13-16](../../backend/src/auth/jwt.strategy.ts#L13); [auth/auth.controller.ts:13-41](../../backend/src/auth/auth.controller.ts#L13) |
| Descripción | La estrategia acepta `Authorization: Bearer`, pero el guard exige antes la cookie y rechaza cualquier petición sin ella. El inicio de sesión no devuelve token y no hay renovación ni sesiones por dispositivo. |
| Riesgo | La app tendría que imitar un navegador o pedir contraseña cada 24 h. |
| Solución | Rutas móviles aparte: access token corto y refresh token rotativo guardado como hash por dispositivo. El guard aceptará Bearer sin cambiar el flujo de cookie. |
| Dependencias | SEG-03, SEG-14, ARQ-01 |
| Criterio de aceptación | La app inicia sesión, renueva y revoca; la web sigue igual. |
| Plan | Fase 6 |
| Situación | Pendiente de autorización |

## P2: 31 hallazgos

### BD-12 · Folio de cotización calculado con el último id

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P2 · DATABASE |
| Evidencia | Confirmado en código |
| Archivos | `cotizaciones/cotizaciones.service.ts:152-185` (líneas del código auditado, antes de corregir) |
| Descripción | El folio es "último id + 1", se lee antes de insertar y no hay índice único. Con la tabla vacía, crear la primera cotización responde 404. |
| Riesgo | Dos cotizaciones simultáneas reciben el mismo folio. |
| Solución | Insertar, derivar el folio del id generado dentro de una transacción y agregar índice único. |
| Dependencias | BD-05 |
| Criterio de aceptación | Folios únicos en ambos casos. |
| Plan | Fase 2 |
| Situación | Corregido en fase 2; índice listo en fase 3: El folio se deriva del id que genera la base, dentro de una transacción. La primera cotización ya no responde 404. En la fase 3 se declaró el índice único UQ_cotizaciones_folio como manual y se preparó su SQL (backend/sql/fase3/02_indices.sql); se crea en producción después de confirmar con 01_diagnostico.sql que no hay folios repetidos. |

### ERR-02 · Correos reportados como enviados aunque el proveedor los rechace

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P2 · ERROR_HANDLING |
| Evidencia | Confirmado en código |
| Archivos | `seguros/utils/send-certificado-mail.service.ts`; `seguros/utils/send-solicitud-mail.service.ts`; `cotizaciones/utils (send-cotizacion-mail)`; `usuarios/utils/mail.service.ts (sendCuentaCliente)` (líneas del código auditado, antes de corregir) |
| Descripción | Resend devuelve los rechazos en `response.error` sin lanzar excepción, y estos envíos no lo revisan. La recuperación de contraseña y cuentas vencidas sí lo hacen. |
| Riesgo | La pantalla confirma un certificado que nunca salió; la cotización pasa a "enviada". |
| Solución | Centralizar el envío en un servicio que revise `error`, registre el identificador y responda 502. |
| Dependencias | Ninguna |
| Criterio de aceptación | Un rechazo muestra error y no cambia el estatus. |
| Plan | Fase 2 |
| Situación | Corregido en fase 2: El certificado y la cotización responden 502 si Resend rechaza el correo, y la cotización no pasa a enviada. La notificación interna de solicitud y el correo de cuenta nueva solo registran el rechazo, para no reportar como fallida un alta que sí se guardó. |

### ERR-05 · Enviar dos veces una solicitud a Safelink puede duplicar el borrador

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P2 · ERROR_HANDLING |
| Evidencia | Confirmado en código |
| Archivos | [seguros/seguros.service.ts:1678-1873](../../backend/src/seguros/seguros.service.ts#L1678) (1701) |
| Descripción | `sendSolicitudSafeLink` no revisa que el seguro esté en estatus 0. En carga también asigna `tipoCambioMxnVar`, que no es una columna, por lo que ese dato no se guarda, y pone en 0 la suma del contenedor uno. |
| Riesgo | Doble clic o recarga crea otro borrador en Safelink y reemplaza el vínculo del primero. |
| Solución | Exigir estatus 0 con bloqueo de fila, corregir el nombre del campo y usar POST. |
| Dependencias | SEG-13 |
| Criterio de aceptación | La segunda llamada responde 409. |
| Plan | Fase 2 |
| Situación | Parcial: Solo se envía una solicitud en estatus 0, con la fila bloqueada; una segunda petición recibe 409 y no crea otro borrador. Se guarda el tipo de cambio y la suma del contenedor asegurado en pesos. Falta pasar la ruta de GET a POST, que cambia el contrato (SEG-13). |

### SEG-14 · Cambiar la contraseña o cerrar sesión no invalida los tokens emitidos

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P2 · SECURITY |
| Evidencia | Confirmado en código |
| Archivos | [auth/jwt.strategy.ts:25-42](../../backend/src/auth/jwt.strategy.ts#L25); [auth/auth.controller.ts:51-56](../../backend/src/auth/auth.controller.ts#L51); [usuarios/usuarios.service.ts:109-135](../../backend/src/usuarios/usuarios.service.ts#L109) |
| Descripción | El token dura 24 h y no lleva versión ni identificador de sesión. `validate` sí revisa usuario activo y perfil, pero no si hubo cambio de contraseña o cierre de sesión. |
| Riesgo | Un token robado sirve hasta 24 h aunque el usuario cambie su contraseña. |
| Solución | Agregar `versionToken` al usuario y al token, e incrementarlo al cambiar contraseña. Para móvil, sesiones por dispositivo (MOV-01). |
| Dependencias | Conviene diseñarlo junto con MOV-01 |
| Criterio de aceptación | El token previo responde 401. |
| Plan | Fase 2 |
| Situación | Parcial: Cada token lleva una huella de la contraseña: al cambiarla, todas las sesiones anteriores responden 401 y la sesión que hizo el cambio recibe una cookie nueva. Los tokens emitidos antes de publicar se aceptan hasta que venzan (24 h). Cerrar sesión borra la cookie, pero una copia del token sigue vigente hasta que vence: invalidarla requiere guardar estado en el servidor (cambio de esquema o lista en memoria). |

### SEG-15 · La IP de la bitácora se puede falsificar

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P2 · SECURITY |
| Evidencia | Confirmado en código |
| Archivos | `bitacora/registro-bitacora.ts:60-61` (líneas del código auditado, antes de corregir) |
| Descripción | Se usa el encabezado `x-forwarded-for` tal como llega. |
| Riesgo | Si el backend es accesible sin Nginx, o Nginx agrega en vez de reemplazar el encabezado, el cliente elige qué IP queda registrada. |
| Solución | Configurar `trust proxy` con el proxy real y usar `req.ip`. Cerrar el puerto del backend a internet. |
| Dependencias | INF-01 (configuración de Nginx) |
| Criterio de aceptación | La bitácora guarda la IP real. |
| Plan | Fase 2 |
| Situación | Corregido en fase 2: La IP se toma de req.ip, que solo usa x-forwarded-for cuando la petición llega de un proxy de confianza. Por omisión se confía en loopback y redes privadas; se ajusta con TRUST_PROXY. |

### SEG-16 · Datos del usuario insertados sin escapar en el correo a personal SAC

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P2 · SECURITY |
| Evidencia | Confirmado en código |
| Archivos | `seguros/utils/send-solicitud-mail.service.ts:79-123` (líneas del código auditado, antes de corregir) |
| Descripción | Cliente, guía y beneficiario se insertan directo en el HTML. Los demás correos y las plantillas PDF sí escapan. |
| Riesgo | Un usuario del cliente puede insertar enlaces o contenido engañoso en un correo con imagen de SAC. |
| Solución | Usar la misma función de escape de los otros correos. |
| Dependencias | Ninguna |
| Criterio de aceptación | El correo muestra el texto literal. |
| Plan | Fase 2 |
| Situación | Corregido en fase 2: Cliente, cliente base, guía y beneficiario se escapan antes de insertarse en el correo a personal SAC. |

### SEG-17 · Contraseña inicial enviada por correo en texto plano

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P2 · SECURITY |
| Evidencia | Confirmado en código |
| Archivos | `usuarios/usuarios.service.ts:43-47`; `usuarios/utils/mail.service.ts:363,471` (líneas del código auditado, antes de corregir) |
| Descripción | Al crear un usuario, el correo incluye la contraseña, y el sistema no obliga a cambiarla. |
| Riesgo | La contraseña permanece en buzones y en el proveedor de correo. |
| Solución | Enviar un enlace para definir contraseña, reutilizando el flujo de recuperación que ya existe. |
| Dependencias | Ninguna |
| Criterio de aceptación | Ningún correo contiene contraseñas. |
| Plan | Fase 2 |
| Situación | Corregido en fase 2: El alta ya no lleva contraseña: el usuario recibe un enlace que vence en 72 horas para definirla (decisión del 11/12/2026). Mientras tanto, passwordU guarda una marca con la que no se puede iniciar sesión, sin columnas nuevas. La lista de usuarios muestra "Sin contraseña" y permite reenviar el correo solo a esos usuarios, si están activos; cada reenvío invalida el enlace anterior. Si el correo falla, el alta se conserva y se avisa para reenviarlo. Se eliminó el correo que mandaba la contraseña. |

### SEG-18 · El secreto de sesión también vive en el frontend

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P2 · SECURITY |
| Evidencia | Confirmado en código |
| Archivos | `frontend/src/middleware.ts:22` (líneas del código auditado, antes de corregir) |
| Descripción | El middleware valida la firma con el mismo secreto simétrico que usa el backend para emitir tokens. No llega al navegador, pero el servidor del frontend puede crear tokens. |
| Riesgo | Hay dos lugares desde los que puede filtrarse; SEG-03 ocurrió justo por esto. |
| Solución | Firmar con RS256/EdDSA y dejar en el frontend solo la llave pública, o limitar el middleware a revisar que exista la cookie y delegar en `/auth/me`. |
| Dependencias | SEG-03 |
| Criterio de aceptación | El frontend funciona sin poder firmar tokens. |
| Plan | Fase 2 |
| Situación | Corregido en fase 2: El middleware del frontend ya no usa SECRET_JWT: solo revisa que la cookie exista y no haya vencido. La firma la verifica el backend en cada petición y SessionProvider consulta /auth/me al cargar. Falta quitar SECRET_JWT del .env del frontend en el servidor. |

### VAL-04 · El IVA de las cotizaciones está fijo en 16 %

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P2 · VALIDATION |
| Evidencia | Confirmado en código |
| Archivos | `frontend/…/cotizaciones/components/form-cotizacion.tsx:213,220,232,244`; `empresa/entities (cuotaIvaE)`; `cotizaciones/cotizaciones.service.ts` (líneas del código auditado, antes de corregir) |
| Descripción | La cotización calcula IVA y total en el navegador con `.16`, mientras el seguro usa el IVA de empresa. El servidor guarda lo que recibe. |
| Riesgo | Si cambia el IVA configurado, cotización y seguro no coincidirán. |
| Solución | Calcular en el servidor con `cuotaIvaE`. |
| Dependencias | SEG-06 (misma función de cálculo) |
| Criterio de aceptación | Un solo cálculo de IVA en todo el sistema. |
| Plan | Fase 2 |
| Situación | Corregido en fase 2: El servidor calcula IVA y total de la cotización con el IVA configurado de la empresa, al crear y al editar. La pantalla usa el mismo IVA para mostrarlo. |

### VAL-05 · Las cotizaciones integrales se comparan mal al aplicarlas a una carga

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P2 · VALIDATION |
| Evidencia | Confirmado en código |
| Archivos | `seguros/seguros.service.ts:1431-1462` (líneas del código auditado, antes de corregir) |
| Descripción | Solo la cotización tipo 1 se compara por cuota. La integral (tipo 3) cae en la rama de contenedor y se compara contra costos de contenedor, aunque el seguro sea de carga. |
| Riesgo | Una cotización integral usada en carga casi nunca coincide: se guarda `idCotizacionSeg = 0`. |
| Solución | Elegir la comparación por el tipo de solicitud del seguro, no solo por el tipo de cotización. |
| Dependencias | SEG-06 |
| Criterio de aceptación | La cotización queda ligada y en estatus 3. |
| Plan | Fase 2 |
| Situación | Corregido en fase 2: La comparación se elige por el tipo de seguro: una carga compara la cuota y un contenedor los costos de contenedor, sea la cotización de carga, de contenedor o integral. |

### BD-09 · Sin llaves foráneas ni relaciones

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P2 · DATABASE |
| Evidencia | Confirmado en código |
| Archivos | information_schema de la BD local: 0 llaves foráneas en 47 tablas; 47 entidades sin @ManyToOne/@OneToMany |
| Descripción | Las relaciones existen solo en consultas escritas a mano. |
| Riesgo | La BD acepta ids inexistentes. Con `INNER JOIN` en clientes y beneficiarios, un registro con referencia rota desaparece del listado. |
| Solución | Primero limpiar y convertir los `0` usados como "sin relación" a `NULL`; después agregar llaves por etapas, empezando por `facturas_pagos`, `factura_conceptos` y `domicilio_cliente`. |
| Dependencias | BD-08 (migraciones) |
| Criterio de aceptación | Llaves en las relaciones críticas sin errores en el sistema. |
| Plan | Fase 3 |
| Situación | Pendiente de diagnóstico: 01_diagnostico.sql cuenta las referencias rotas de las relaciones críticas y los 0 usados como "sin relación". Las llaves se agregan cuando esas cuentas estén en cero, empezando por facturas_pagos, factura_conceptos y domicilio_cliente. |

### BD-10 · Faltan índices en columnas consultadas con frecuencia

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P2 · DATABASE |
| Evidencia | Confirmado en código |
| Archivos | EXPLAIN local: type ALL en seguros por idClienteSeg, numGuiaSeg e idFacturaSeg, y en bitacora por fechaB; Solo 4 índices secundarios en toda la BD |
| Descripción | Las búsquedas y uniones principales recorren la tabla completa. |
| Riesgo | Los tiempos crecerán con el volumen. **Hoy no hay impacto medible**: la BD local tiene 17 seguros y 8 facturas. |
| Solución | Índices respaldados por consultas reales, listados en 06_AUDITORIA_BASE_DE_DATOS.md. Aplicarlos después de repetir EXPLAIN con volumen de producción. |
| Dependencias | Copia con volumen real |
| Criterio de aceptación | `type` pasa de ALL a ref/range en las consultas listadas. |
| Plan | Fase 3 |
| Situación | Preparado: Nueve índices respaldados por consultas reales declarados como manuales (synchronize: false: el arranque no los crea ni los borra) con su SQL en backend/sql/fase3/02_indices.sql y los EXPLAIN de comparación en 03_explain.sql. Una prueba ejecuta los scripts y confirma que el arranque no los toca. Se aplican después de repetir EXPLAIN con volumen real, como pide la auditoría. |

### BD-11 · Importes guardados en punto flotante

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P2 · DATABASE |
| Evidencia | Confirmado en código |
| Archivos | backend/src/clientes/entities; backend/src/empresa/entities; backend/src/distribuidores/entities; backend/src/cotizaciones/entities; [seguros/entities/seguros.entity.ts](../../backend/src/seguros/entities/seguros.entity.ts) (incrementalSeg, cuotaAsignadaClienteSeg, ivaAsignadoSeg); [seguros/seguros.service.ts:1505,1517](../../backend/src/seguros/seguros.service.ts#L1505) |
| Descripción | Cuotas, costos e importes usan `float`, que no representa con exactitud los decimales. `saveCalculoCostos` compara cuota y costo de la cotización con `!=`. |
| Riesgo | Diferencias de centavos, y una diferencia de precisión desliga la cotización del seguro. |
| Solución | Pasar a `DECIMAL` con la precisión que cada campo necesite y comparar con tolerancia. |
| Dependencias | BD-08 |
| Criterio de aceptación | Importes en DECIMAL y sumas iguales a las actuales redondeadas a centavos. |
| Plan | Fase 3 |
| Situación | Pendiente de diagnóstico: 01_diagnostico.sql lista las columnas en punto flotante y genera la consulta que mide sus decimales. El cambio a DECIMAL no puede hacerse por la entidad mientras synchronize esté activo: TypeORM borraría y recrearía cada columna y se perderían los datos. Se hará con ALTER TABLE ... MODIFY revisado, después del respaldo y ensayado sobre una copia. |

### BD-13 · Esquema local distinto de las entidades y tablas sin uso

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P2 · DATABASE |
| Evidencia | Confirmado en código |
| Archivos | Comparación de las 47 entidades contra information_schema local; backend/src/cotizaciones/entities; backend/src/transportistas/entities |
| Descripción | En la BD local faltan las tablas `agentes_cotizacion` y `transportistas` y seis columnas (`seguros` 4, `cotizaciones` 1, `empresa` 1). Existen `comisiones` y `rango_comision`, vacías y sin entidad. |
| Riesgo | La BD local no se ha sincronizado con el código actual. No prueba nada sobre producción. |
| Solución | Comparar también producción. Decidir si se retiran las dos tablas heredadas. |
| Dependencias | Acceso de lectura a producción |
| Criterio de aceptación | Diferencias explicadas y documentadas. |
| Plan | Fase 3 |
| Situación | Parcial: revisar-esquema compara cualquier base contra las entidades. En la local: 8 cambios reales (2 tablas y 6 columnas que faltan porque no se ha sincronizado), 4 valores por omisión con funciones y 137 diferencias falsas por usar el tipo mysql con MariaDB; comisiones y rango_comision no tienen entidad. Falta ejecutarlo contra producción. |

### INF-03 · Cambios directos a main sin revisión ni verificación automática

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P2 · INFRASTRUCTURE |
| Evidencia | Confirmado en código |
| Archivos | git log: 57 commits en main, sin ramas ni PR; Sin flujos de CI |
| Descripción | Nada impide publicar código que no compila o no pasa pruebas. |
| Riesgo | Errores en producción. |
| Solución | Rama por cambio, PR con verificación (compilar, pruebas, auditoría) y etiqueta por versión desplegada. |
| Dependencias | PRU-01 |
| Criterio de aceptación | `main` solo recibe cambios verificados. |
| Plan | Fase 3 |
| Situación | Parcial: Se agregó .github/workflows/verificacion.yml: compila, ejecuta pruebas unitarias y completas con una base MariaDB temporal, hace el build y revisa dependencias en cada pull request y push a main. Falta activar en GitHub la regla que exige la verificación en main y trabajar con ramas; aún no se ha ejecutado en GitHub porque no se ha subido. |

### INF-04 · Sin punto de salud, métricas ni alertas

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P2 · INFRASTRUCTURE |
| Evidencia | Confirmado en código |
| Archivos | [app.module.ts](../../backend/src/app.module.ts) (sin Terminus ni ruta de salud); [usuarios/utils/mail.service.ts](../../backend/src/usuarios/utils/mail.service.ts) (console.error) |
| Descripción | No hay forma automática de saber si el sistema, la BD o los proveedores fallan. Los registros no llevan identificador de petición. |
| Riesgo | Los usuarios avisan antes que el sistema. |
| Solución | `GET /api/health` con revisión de BD, monitoreo externo de disponibilidad, registro estructurado y alertas por errores 5xx y de timbrado. |
| Dependencias | INF-01 |
| Criterio de aceptación | Alerta en menos de cinco minutos. |
| Plan | Fase 3 |
| Situación | Parcial: GET /api/health sin sesión: 200 si la base responde, 503 si no contesta en 3 segundos, sin datos internos. Falta darlo de alta en un monitor externo con avisos. |

### INF-05 · Configuración sin validar al arrancar

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P2 · INFRASTRUCTURE |
| Evidencia | Confirmado en código |
| Archivos | `app.module.ts:50-68`; `(variables process.env leídas en cada uso)` (líneas del código auditado, antes de corregir) |
| Descripción | Solo `SECRET_JWT` falla con un mensaje claro. El puerto de la BD está fijo y no se configura el tamaño del grupo de conexiones. No hay `.env.example`. |
| Riesgo | Una variable faltante se descubre hasta que alguien timbra o certifica. |
| Solución | `validationSchema` en `ConfigModule`, `.env.example` sin valores y grupo de conexiones configurable. |
| Dependencias | Ninguna |
| Criterio de aceptación | El arranque falla indicando qué variable falta. |
| Plan | Fase 3 |
| Situación | Corregido en fase 3: El backend no arranca si falta una variable obligatoria o un valor tiene formato inválido, y el mensaje solo nombra la variable. Puerto de la base (PUERTO_DB) y número de conexiones (CONEXIONES_DB) configurables. Un secreto corto solo genera aviso, para no dejar fuera de servicio a producción. node dist/scripts/revisar-entorno.js revisa el .env antes de publicar. |

### INF-06 · Archivos guardados en el disco del servidor y `uploads` sin excluir de git

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P2 · INFRASTRUCTURE |
| Evidencia | Confirmado en código |
| Archivos | backend/.gitignore (excluye /storage, no /uploads); [main.ts:9-9](../../backend/src/main.ts#L9); [beneficiarios/beneficiarios.service.ts:20](../../backend/src/beneficiarios/beneficiarios.service.ts#L20) |
| Descripción | Constancias, imágenes y PDF viven en el disco local. `uploads` podría versionarse por error. |
| Riesgo | Los archivos se pierden con el servidor, y con dos instancias cada una tendría los suyos. |
| Solución | Incluirlos en el respaldo (INF-02), excluir `uploads` de git y valorar almacenamiento de objetos si se crece a más de una instancia. |
| Dependencias | INF-02 |
| Criterio de aceptación | Carpeta excluida y archivos dentro del respaldo. |
| Plan | Fase 3 |
| Situación | Parcial: uploads y temp excluidos de git. La guía del servidor incluye storage y uploads en el respaldo; falta que el respaldo exista (INF-02). |

### SEG-19 · Encabezados de seguridad del frontend no configurados en el repositorio

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P2 · SECURITY |
| Evidencia | Pendiente de verificación |
| Archivos | `frontend/next.config.mjs`; `main.ts:13` (líneas del código auditado, antes de corregir) |
| Descripción | Helmet protege solo las respuestas del API. Next.js no define CSP, HSTS, `frame-ancestors` ni `Referrer-Policy`. |
| Riesgo | Sin ellos, la aplicación podría mostrarse dentro de otra página (clickjacking). |
| Solución | Definir encabezados en Nginx o en `next.config.mjs`. Empezar la CSP en modo solo reporte. |
| Dependencias | INF-01 |
| Criterio de aceptación | Encabezados presentes en inicio y en inicio de sesión. |
| Plan | Fase 3 |
| Situación | Corregido en fase 3: El frontend envía X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy y una CSP en modo solo reporte, y ya no anuncia Next.js. HSTS va en Nginx (ejemplo en docs/servidor). |

### ARQ-01 · API sin versión ni documentación de contrato

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P2 · ARCHITECTURE |
| Evidencia | Confirmado en código |
| Archivos | `main.ts:59`; `backend/package.json (sin @nestjs/swagger)` (líneas del código auditado, antes de corregir) |
| Descripción | Las rutas cuelgan de `/api` sin versión y no existe OpenAPI. |
| Riesgo | Una app instalada no se actualiza al instante: cualquier cambio de respuesta puede romperla. |
| Solución | Versionado por URI (`/api/v1`) y Swagger generado desde los DTO, visible solo fuera de producción o con sesión. |
| Dependencias | VAL-01, VAL-02 |
| Criterio de aceptación | Contrato publicado y validado automáticamente. |
| Plan | Fase 4 |
| Situación | Corregido en fase 4: Todas las rutas responden también en /api/v1 (las actuales siguen igual). Documentación OpenAPI en /api/docs, solo fuera de producción o con DOCUMENTACION_API=true; incluye solo las rutas /api/v1. Nueva dependencia @nestjs/swagger 11.4.8, compatible con Nest 11, con su analítica de instalación apagada. |

### ERR-01 · Sin formato único de respuestas y errores

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P2 · ERROR_HANDLING |
| Evidencia | Confirmado en código |
| Archivos | `Ver columna "Respuesta" de 09_INVENTARIO_API.md`; `(no existe ningún ExceptionFilter propio)` (líneas del código auditado, antes de corregir) |
| Descripción | Las escrituras regresan `"ok"`, un booleano, un número, la fila de bitácora o la entidad. Los errores no llevan código de negocio y un id inválido responde 406 en vez de 400. |
| Riesgo | Cada cliente debe interpretar cada endpoint por separado. |
| Solución | Adoptar el estándar de 05_AUDITORIA_CALIDAD_Y_ERRORES.md en las rutas `/api/v1`, sin cambiar las actuales hasta migrar la web. |
| Dependencias | ARQ-01 |
| Criterio de aceptación | Todas las rutas v1 cumplen el esquema publicado. |
| Plan | Fase 4 |
| Situación | Corregido en fase 4: En /api/v1 las respuestas van como { data, meta: { requestId } } y los errores como { error: { code, message, details, requestId } }, con details por campo en las validaciones. Cada respuesta lleva X-Request-Id. Las rutas sin versión responden exactamente como antes; la web solo aprendió a leer el formato nuevo. |

### REN-03 · Páginas pesadas sin carga diferida

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P2 · PERFORMANCE |
| Evidencia | Confirmado en código |
| Archivos | `next build: /seguros 420 kB, /facturas 369 kB, comisiones 337-338 kB, facturación anual 329 kB (First Load JS)`; `frontend/…/(sin next/dynamic ni React.lazy)` (líneas del código auditado, antes de corregir) |
| Descripción | Formularios de miles de líneas, modales y gráficas se incluyen en la primera carga. |
| Riesgo | Primera visita lenta en equipos modestos o redes móviles. |
| Solución | Cargar con `next/dynamic` los formularios y modales al abrirlos, y `recharts` solo en dashboard y reportes. |
| Dependencias | Ninguna |
| Criterio de aceptación | /seguros por debajo de 250 kB sin cambios visibles. |
| Plan | Fase 4 |
| Situación | Corregido en fase 4: Los formularios y vistas previas que solo aparecen al abrir un modal se descargan hasta entonces: /seguros pasa de 421 a 348 kB y /facturas de 369 a 333 kB en la primera carga. |

### REN-05 · Un solo indicador de carga para todas las peticiones

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P2 · PERFORMANCE |
| Evidencia | Confirmado en código |
| Archivos | `frontend/…/home/context/index.tsx` (líneas del código auditado, antes de corregir) |
| Descripción | `loading` es un booleano global: la primera petición que termina lo apaga aunque otras sigan. |
| Riesgo | Botones que se habilitan antes de tiempo. |
| Solución | Estado de carga por acción. |
| Dependencias | Ninguna |
| Criterio de aceptación | El botón permanece deshabilitado hasta que termina su propia petición. |
| Plan | Fase 4 |
| Situación | Corregido en fase 4: La pantalla de carga sigue visible mientras quede alguna petición que empezó con ella encendida, aunque otra termine antes. |

### REN-06 · Inicio de sesión en Safelink en cada operación

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P2 · PERFORMANCE |
| Evidencia | Confirmado en código |
| Archivos | `utils/get-token-safelink.service.ts`; `seguros/seguros.service.ts:614-843,935-1300` (líneas del código auditado, antes de corregir) |
| Descripción | Cada operación pide token nuevo y tipo de cambio. `createContenedor` lo repite por contenedor y `update` consulta Safelink aun cuando no enviará nada. |
| Riesgo | Más tiempo de espera y posible límite del proveedor. |
| Solución | Guardar el token en memoria por usuario hasta poco antes de su vencimiento y reutilizar `TipoCambioService`, que ya tiene caché. |
| Dependencias | Confirmar la vigencia del token de Safelink |
| Criterio de aceptación | Un solo inicio de sesión por usuario durante la vigencia. |
| Plan | Fase 4 |
| Situación | Corregido en fase 4: El token de Safelink se reutiliza por cuenta hasta 60 s antes de vencer, como máximo TOKEN_SAFELINK_CACHE_SEGUNDOS (1800 por omisión; 0 lo apaga). Solo se guarda si el token trae su vencimiento; si no, se inicia sesión cada vez, como antes. Cambiar la contraseña de Safelink usa una sesión nueva. |

### SEG-13 · Operaciones que modifican datos expuestas con GET

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P2 · SECURITY |
| Evidencia | Confirmado en código |
| Archivos | [seguros/seguros.controller.ts:111,117,132](../../backend/src/seguros/seguros.controller.ts#L111); [facturas/facturas.controller.ts:85,101,195](../../backend/src/facturas/facturas.controller.ts#L85); [clientes/clientes.controller.ts:60](../../backend/src/clientes/clientes.controller.ts#L60); [cotizaciones/cotizaciones.controller.ts:68](../../backend/src/cotizaciones/cotizaciones.controller.ts#L68); [beneficiarios/beneficiarios.controller.ts:76](../../backend/src/beneficiarios/beneficiarios.controller.ts#L76); [auth/auth.controller.ts:60](../../backend/src/auth/auth.controller.ts#L60) |
| Descripción | Fijar, bloquear, activar monitoreo, enviar a Safelink, solicitar factura, marcar PUE y enviar cotización usan GET. |
| Riesgo | Repetición accidental por recarga, precarga o reintento. El CSRF está mitigado con la cookie `SameSite=Strict`. |
| Solución | Crear rutas POST/PATCH equivalentes, migrar el frontend y retirar después las GET. |
| Dependencias | ARQ-01 |
| Criterio de aceptación | Todas las escrituras usan POST, PATCH o DELETE. |
| Plan | Fase 4 |
| Situación | Parcial: Las 9 acciones que modificaban datos con GET tienen su equivalente PATCH o POST y la web ya usa los nuevos. Los GET se conservan por compatibilidad: se retiran cuando el registro del servidor confirme que nadie los llama. Cerrar sesión ya tenía POST. |

### SEG-20 · Mensajes de error de terceros devueltos al usuario

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P2 · SECURITY |
| Evidencia | Confirmado en código |
| Archivos | `utils/throw-error.service.ts` (líneas del código auditado, antes de corregir) |
| Descripción | El mensaje de Safelink, SICOFI o de la excepción interna se concatena en la respuesta. |
| Riesgo | Puede mostrar detalles internos del proveedor o del sistema. |
| Solución | Mensaje genérico con código y número de seguimiento; el detalle queda solo en el registro. Los errores de captura que el usuario deba corregir se permiten de forma explícita. |
| Dependencias | ERR-01 |
| Criterio de aceptación | Ninguna respuesta 5xx incluye texto interno. |
| Plan | Fase 4 |
| Situación | Corregido en fase 4: Un error interno responde un mensaje genérico con número de seguimiento y el detalle queda solo en el registro. Los rechazos de captura de Safelink o SICOFI se muestran limpios (sin etiquetas, máximo 300 caracteres); un rechazo de credenciales responde 502, sin tiempo de respuesta 504. |

### VAL-06 · RFC, correo y tipos de texto sin validar de forma uniforme

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P2 · VALIDATION |
| Evidencia | Confirmado en código |
| Archivos | `clientes/dto`; `beneficiarios/dto`; `auth/dto/login-auth.dto.ts`; `cotizaciones/dto`; `frontend/…/catalogos/clientes/components/form-cliente.tsx` (líneas del código auditado, antes de corregir) |
| Descripción | El RFC solo se valida por longitud y el correo del cliente no usa `@IsEmail`. Varios DTO hacen `value.toLowerCase()` sin comprobar que sea texto. |
| Riesgo | Facturas rechazadas por RFC mal escrito, correos que no llegan y error 500 si llega un número donde se espera texto. |
| Solución | Decoradores propios `@EsRfc()` y `@CorreoNormalizado()`, compartidos por todos los DTO. |
| Dependencias | Revisar RFC ya registrados |
| Criterio de aceptación | Responde 400 con mensaje por campo. |
| Plan | Fase 4 |
| Situación | Corregido en fase 4: @EsRfc() valida el formato del SAT en el alta y la edición de clientes y en el alta de beneficiarios; @CorreoNormalizado() quita espacios, pasa a minúsculas y valida el correo sin provocar error 500 si llega un número. La web revisa el mismo formato de RFC. El RFC de la empresa sigue con la validación de longitud. Antes de publicar, ejecutar backend/sql/fase4/01_rfc_diagnostico.sql (solo lectura). |

### ARQ-02 · Archivos demasiado grandes con varias responsabilidades

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P2 · ARCHITECTURE |
| Evidencia | Confirmado en código |
| Archivos | [frontend/…/seguros/components/form-seguro-mercancia-safe.tsx](../../frontend/src/app/%28DashboardLayout%29/seguros/components/form-seguro-mercancia-safe.tsx) (4,807 líneas, unos 110 useState); [frontend/…/seguros/components/form-seguro-contenedor-safe.tsx](../../frontend/src/app/%28DashboardLayout%29/seguros/components/form-seguro-contenedor-safe.tsx) (3,379); [seguros/seguros.service.ts](../../backend/src/seguros/seguros.service.ts) (1,995); [facturas/facturas.service.ts](../../backend/src/facturas/facturas.service.ts) (1,188) |
| Descripción | Un mismo archivo captura, valida, calcula, transforma y llama al API. En el servicio de seguros se repite la construcción del envío a Safelink. |
| Riesgo | Corregir un punto deja otro sin corregir; BD-07 y VAL-03 son ejemplos. |
| Solución | Dividir gradualmente, con pruebas primero: secciones de formulario, validadores puros, `SafelinkClient` y servicio de cálculo. |
| Dependencias | PRU-01 |
| Criterio de aceptación | Cada extracción mantiene las pruebas en verde y no cambia el comportamiento. |
| Plan | Fase 5 |
| Situación | Pendiente: se divide al modificar cada archivo (ver [21](21_EJECUCION_FASE_5.md)) |

### REN-04 · Stores de Zustand consumidos completos

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P2 · PERFORMANCE |
| Evidencia | Confirmado en código |
| Archivos | [frontend/…/seguros/page.tsx](../../frontend/src/app/%28DashboardLayout%29/seguros/page.tsx); [frontend/…/seguros/components/form-seguro-mercancia-safe.tsx](../../frontend/src/app/%28DashboardLayout%29/seguros/components/form-seguro-mercancia-safe.tsx); [frontend/…/home/context/index.tsx](../../frontend/src/app/%28DashboardLayout%29/home/context/index.tsx) |
| Descripción | Los componentes usan `useXStore()` sin selector: cualquier cambio del store los vuelve a dibujar. El store de inicio se usa en casi todas las páginas para avisos y `loading`. |
| Riesgo | Dibujos innecesarios en formularios con más de 100 estados. |
| Solución | Selectores con `useShallow`, empezando por los formularios de seguros. |
| Dependencias | ARQ-02 |
| Criterio de aceptación | Cambiar un aviso no redibuja el formulario. |
| Plan | Fase 5 |
| Situación | **Corregido en fase 5** (ver [21](21_EJECUCION_FASE_5.md)) |

### MOV-02 · Crear, timbrar y pagar no admiten reintento seguro

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P2 · MOBILE_READINESS |
| Evidencia | Confirmado en código |
| Archivos | [seguros/seguros.controller.ts:197,209](../../backend/src/seguros/seguros.controller.ts#L197); [facturas/facturas.controller.ts:34,41,73](../../backend/src/facturas/facturas.controller.ts#L34) |
| Descripción | No existe clave de idempotencia. En red móvil es común que la respuesta se pierda aunque la operación haya terminado. |
| Riesgo | El reintento crea un segundo seguro o CFDI. |
| Solución | Encabezado `Idempotency-Key` guardado con la respuesta en las operaciones que crean. |
| Dependencias | BD-03, BD-05 |
| Criterio de aceptación | La segunda petición devuelve el primer resultado sin crear nada. |
| Plan | Fase 6 |
| Situación | Pendiente de autorización |

### MOV-03 · Las respuestas mezclan formatos de fecha, número y booleano

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P2 · MOBILE_READINESS |
| Evidencia | Confirmado en código |
| Archivos | 13_CONTRATOS_API_MOVIL.md; [seguros/seguros.service.ts:881-905](../../backend/src/seguros/seguros.service.ts#L881); [app.module.ts:71-74](../../backend/src/app.module.ts#L71) |
| Descripción | Las consultas SQL directas devuelven `0/1` para booleanos y texto para `DECIMAL`. Conviven fechas ISO, `AAAA-MM-DD` y `DD/MM/AAAA`. |
| Riesgo | Errores de conversión en Dart, que es estricto con los tipos. |
| Solución | DTO de salida en v1: booleanos reales, importes como texto decimal, fechas ISO con zona horaria. |
| Dependencias | ARQ-01, ERR-01 |
| Criterio de aceptación | Cada campo tiene un solo tipo documentado. |
| Plan | Fase 6 |
| Situación | Pendiente de autorización |

## P3: 9 hallazgos

### ARQ-03 · Acceso al API repetido en cada store

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P3 · ARCHITECTURE |
| Evidencia | Confirmado en código |
| Archivos | 186 llamadas a Axios localizadas en el frontend, sin axios.create; `frontend/src/app/(DashboardLayout)/*/context/index.tsx` |
| Descripción | Cada acción repite URL base, credenciales, `loading`, aviso y captura de errores. |
| Riesgo | Comportamientos distintos entre módulos. |
| Solución | Instancia única de Axios con tiempo límite e interceptores, y una función auxiliar para acciones. `lib/http.ts` ya centraliza los mensajes. |
| Dependencias | Ninguna |
| Criterio de aceptación | Los módulos migrados usan la instancia común. |
| Plan | Fase 5 |
| Situación | Parcial (ver [21](21_EJECUCION_FASE_5.md)) |

### ARQ-04 · Restos de plantilla y código sin uso

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P3 · ARCHITECTURE |
| Evidencia | Confirmado en código |
| Archivos | frontend/src/app/auth/register; frontend/src/app/(DashboardLayout)/icons; MenuData.ts (1,074 líneas); knip: 31 archivos y 3 dependencias sin uso; 9 endpoints que la web no usa o solo usa de forma dinámica (ver 09); [frontend/netlify.toml](../../frontend/netlify.toml); README de plantilla en ambos proyectos |
| Descripción | Páginas, menús y dependencias de la plantilla siguen publicados. `react-icons` se usa sin estar declarada en `package.json`. |
| Riesgo | Páginas públicas sin función, como `/auth/register`, e instalaciones que fallen por la dependencia faltante. |
| Solución | Retirar por grupos tras confirmar cada caso, declarar `react-icons` y escribir README reales. |
| Dependencias | Autorización por grupo |
| Criterio de aceptación | Compila, navega igual y `knip` no reporta archivos sin uso. |
| Plan | Fase 5 |
| Situación | Parcial (ver [21](21_EJECUCION_FASE_5.md)) |

### ARQ-05 · Tipado débil y formato inconsistente en el backend

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P3 · ARCHITECTURE |
| Evidencia | Confirmado en código |
| Archivos | [backend/tsconfig.json](../../backend/tsconfig.json) (noImplicitAny: false); eslint: 1,091 usos inseguros de any y 285 variables sin uso; 18,364 de 19,851 errores de eslint son de formato |
| Descripción | El compilador no avisa cuando un dato no tiene tipo, y el volumen de avisos de formato oculta los importantes. |
| Riesgo | Errores como el campo inexistente de ERR-05 pasan inadvertidos. |
| Solución | Aplicar formato en un commit aislado y activar reglas estrictas por carpeta, empezando por facturas y seguros. |
| Dependencias | Ninguna |
| Criterio de aceptación | Cero avisos de tipos en los módulos migrados. |
| Plan | Fase 5 |
| Situación | Pendiente: requiere un commit aislado (ver [21](21_EJECUCION_FASE_5.md)) |

### ARQ-06 · Datos de empresa permanecen en el navegador tras cerrar sesión

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P3 · ARCHITECTURE |
| Evidencia | Confirmado en código |
| Archivos | [frontend/…/home/context/index.tsx:829-846](../../frontend/src/app/%28DashboardLayout%29/home/context/index.tsx#L829); [frontend/src/app/auth/context/index.tsx](../../frontend/src/app/auth/context/index.tsx) |
| Descripción | El store `home-store` guarda en `localStorage` empresa y catálogos, y al cerrar sesión solo se limpia `session-storage`. |
| Riesgo | En un equipo compartido quedan visibles los costos y datos de la empresa. |
| Solución | Limpiar `home-store` al cerrar sesión y guardar solo catálogos públicos. |
| Dependencias | Ninguna |
| Criterio de aceptación | Sin datos de empresa después de salir. |
| Plan | Fase 5 |
| Situación | **Corregido en fase 5** (ver [21](21_EJECUCION_FASE_5.md)) |

### MEM-01 · Consumo de memoria por catálogos retenidos

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P3 · MEMORY |
| Evidencia | Riesgo potencial |
| Archivos | [frontend/…/catalogos/clientes/context/index.tsx:698](../../frontend/src/app/%28DashboardLayout%29/catalogos/clientes/context/index.tsx#L698); [frontend/…/catalogos/beneficiarios/context/index.tsx:387](../../frontend/src/app/%28DashboardLayout%29/catalogos/beneficiarios/context/index.tsx#L387); [frontend/…/configuracion/empresa/context/index.tsx:106](../../frontend/src/app/%28DashboardLayout%29/configuracion/empresa/context/index.tsx#L106) |
| Descripción | Los códigos postales quedan en tres stores globales durante toda la sesión. **No se confirmaron fugas:** los temporizadores, listeners y URL temporales revisados tienen limpieza, y Puppeteer cierra sus páginas en `finally`. |
| Riesgo | Pestañas con memoria alta en equipos modestos. |
| Solución | Se resuelve con REN-01. |
| Dependencias | REN-01 |
| Criterio de aceptación | Ningún store conserva el catálogo completo. |
| Plan | Fase 5 |
| Situación | **Corregido en fase 5** (ver [21](21_EJECUCION_FASE_5.md)) |

### MEM-02 · Casi ninguna petición se cancela al salir de la pantalla

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P3 · MEMORY |
| Evidencia | Confirmado en código |
| Archivos | [frontend/…/home/components/modal-clientes-sin-asegurar.tsx](../../frontend/src/app/%28DashboardLayout%29/home/components/modal-clientes-sin-asegurar.tsx); [frontend/…/home/components/modal-facturas-adeudadas.tsx](../../frontend/src/app/%28DashboardLayout%29/home/components/modal-facturas-adeudadas.tsx); [comodities/comodities.service.ts:28-34](../../backend/src/comodities/comodities.service.ts#L28) |
| Descripción | Solo dos componentes usan `AbortController`. En `comodities.service` el temporizador de 5 s no se limpia si la respuesta llega antes; vence solo y no se acumula. |
| Riesgo | Respuestas tardías que pisan datos más nuevos en el store. |
| Solución | Cancelar al desmontar en consultas de detalle y búsquedas, y usar la opción `timeout` de Axios. |
| Dependencias | ARQ-03 |
| Criterio de aceptación | Las consultas de detalle se cancelan al salir. |
| Plan | Fase 5 |
| Situación | **Corregido en fase 5** (ver [21](21_EJECUCION_FASE_5.md)) |

### REN-07 · Íconos descargados de un servicio externo

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P3 · PERFORMANCE |
| Evidencia | Confirmado en código |
| Archivos | 98 archivos importan @iconify/react; no hay addCollection ni addIcon |
| Descripción | Sin colecciones registradas, la librería pide los íconos a su API pública en tiempo de ejecución. |
| Riesgo | Los íconos dependen de un tercero y de la red. |
| Solución | Incluir en el proyecto solo los íconos usados. |
| Dependencias | Ninguna |
| Criterio de aceptación | Ninguna petición externa de íconos. |
| Plan | Fase 5 |
| Situación | **Corregido en fase 5** (ver [21](21_EJECUCION_FASE_5.md)) |

### SEG-21 · Consultas SQL con valores interpolados

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P3 · SECURITY |
| Evidencia | Confirmado en código |
| Archivos | [seguros/seguros.service.ts:888,899,1921](../../backend/src/seguros/seguros.service.ts#L888); [clientes/clientes.service.ts:100,104](../../backend/src/clientes/clientes.service.ts#L100); [beneficiarios/beneficiarios.service.ts:182,219](../../backend/src/beneficiarios/beneficiarios.service.ts#L182); [domicilio-cliente/domicilio-cliente.service.ts:38,81](../../backend/src/domicilio-cliente/domicilio-cliente.service.ts#L38); [home/home.controller.ts:75,82](../../backend/src/home/home.controller.ts#L75) |
| Descripción | Se interpolan ids en el texto SQL. En casi todos los casos `ParseIntPipe` ya los convirtió a número, así que **no se confirmó inyección**. Los DELETE de `home` no tienen ese pipe. |
| Riesgo | Un cambio futuro que quite el pipe abriría una inyección. |
| Solución | Parámetros `?`, como ya hacen facturas, reportes y dashboard. |
| Dependencias | Ninguna |
| Criterio de aceptación | Sin valores de entrada interpolados en consultas. |
| Plan | Fase 5 |
| Situación | **Corregido en fase 5** (ver [21](21_EJECUCION_FASE_5.md)) |

### SEG-22 · Detalles menores de autenticación

| Campo | Detalle |
|---|---|
| Prioridad y categoría | P3 · SECURITY |
| Evidencia | Confirmado en código |
| Archivos | [auth/auth.service.ts](../../backend/src/auth/auth.service.ts) (login); [auth/auth.module.ts](../../backend/src/auth/auth.module.ts) (JwtModule); Regla de contraseña de 8 a 15 caracteres en backend y en frontend/src/lib/password.ts |
| Descripción | El inicio de sesión responde antes cuando el correo no existe; el token no lleva `issuer` ni `audience`; la contraseña se limita a 15 caracteres. |
| Riesgo | Enumeración de correos midiendo tiempos y contraseñas menos largas de lo recomendable. |
| Solución | Comparar contra un hash fijo cuando no exista el usuario, agregar `issuer`/`audience` y subir el máximo a 64 caracteres. |
| Dependencias | SEG-03 y MOV-01 |
| Criterio de aceptación | Tiempos equivalentes y token con emisor y destino. |
| Plan | Fase 5 |
| Situación | **Corregido en fase 5** (ver [21](21_EJECUCION_FASE_5.md)) |
