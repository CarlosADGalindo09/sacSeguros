# 16. Plan de implementación

El orden es: proteger los datos, cerrar los accesos, asegurar el dinero, ordenar la operación y después preparar el API para móvil. **La fase 1 está corregida en el código y sin publicar; de las fases 0 y 1 quedan tareas en el servidor ([17_EJECUCION_FASES_0_Y_1.md](17_EJECUCION_FASES_0_Y_1.md)). La fase 2 está corregida en el código ([18_EJECUCION_FASE_2.md](18_EJECUCION_FASE_2.md)). La fase 3 está avanzada y espera el diagnóstico de producción ([19_EJECUCION_FASE_3.md](19_EJECUCION_FASE_3.md)). La fase 4 está corregida en el código, con dos puntos parciales ([20_EJECUCION_FASE_4.md](20_EJECUCION_FASE_4.md)). Las fases 5 y 6 necesitan autorización expresa.**

## Vista general

```mermaid
flowchart LR
  F0[Fase 0<br/>Respaldo y pruebas] --> F1[Fase 1<br/>Riesgo inmediato]
  F1 --> F2[Fase 2<br/>Integridad y seguridad]
  F2 --> F3[Fase 3<br/>Base de datos<br/>e infraestructura]
  F2 --> F4[Fase 4<br/>Contrato del API<br/>y rendimiento]
  F3 --> F4
  F4 --> F5[Fase 5<br/>Mantenimiento]
  F4 --> F6[Fase 6<br/>Preparación móvil]
  F6 --> FL[Inicio de Flutter]
```

La fase 5 puede avanzar en paralelo con la 6. No se incluyen fechas, porque dependen del número de personas y de la respuesta de Safelink y SICOFI.

## Reglas para todas las fases

1. Un cambio por hallazgo o grupo pequeño, en su propia rama y con su identificador.
2. Primero la prueba que demuestra el problema; después la corrección.
3. Probar con Safelink y SICOFI de prueba o simulados, nunca con los reales.
4. No cambiar reglas de negocio sin confirmación escrita.
5. Respaldo antes de publicar y forma de regresar definida.
6. Actualizar el estado en [14_BACKLOG_CORRECCIONES.md](14_BACKLOG_CORRECCIONES.md).

## Fase 0. Condiciones previas

| Tarea | Terminada cuando |
|---|---|
| Comprobar el respaldo de BD y archivos (INF-02) | Se restauró una copia en un ambiente aislado |
| Crear una base exclusiva para pruebas | Las pruebas nunca tocan desarrollo ni producción |
| Simular Safelink, SICOFI y correo | Se puede recorrer el flujo completo sin efectos reales |
| Ejecutar en producción las consultas de solo lectura del documento 06 | Se sabe si BD-01, BD-04 o BD-06 ya dañaron datos |
| Confirmar las llaves de Safelink (ERR-04) | Respuesta documentada |

**Riesgo:** descubrir que no hay respaldo. En ese caso, crearlo es lo primero y lo único.

## Fase 1. Riesgo inmediato

| ID | Prioridad | Hallazgo | Evidencia | Plan | Situación |
|---|---|---|---|---|---|
| BD-01 | P0 | Editar un seguro ya certificado borra su vínculo con Safelink | Confirmado en código | Fase 1 | **Corregido** |
| SEG-01 | P0 | Cualquier sesión puede crear un usuario administrador | Confirmado en código | Fase 1 | **Corregido** |
| SEG-03 | P0 | El secreto que firma las sesiones está en el historial de git | Confirmado en código | Fase 1 | Pendiente en el servidor |
| SEG-04 | P0 | Un usuario del cliente puede leer la información de todos los clientes | Confirmado en código | Fase 1 | **Corregido** |
| SEG-05 | P0 | Un usuario del cliente puede modificar datos de otros clientes y de la empresa | Confirmado en código | Fase 1 | **Corregido** |
| SEG-06 | P0 | El servidor acepta del navegador el precio y el estatus del seguro | Confirmado en código | Fase 1 | **Corregido** |
| SEG-07 | P0 | Un usuario del cliente puede timbrar, cancelar y marcar facturas como pagadas | Confirmado en código | Fase 1 | **Corregido** |
| BD-06 | P1 | Cambiar el domicilio predeterminado afecta a todos los clientes | Confirmado en código | Fase 1 | **Corregido** |
| ERR-04 | P1 | Dos llaves de Safelink distintas dentro del mismo flujo | Pendiente de verificación | Fase 1 | Pendiente en el servidor |
| INF-02 | P1 | No hay evidencia de respaldos ni de restauración probada | Pendiente de verificación | Fase 1 | Pendiente en el servidor |
| PRU-01 | P1 | Casi no hay pruebas automáticas | Confirmado en código | Fase 1 | **Corregido en fase 1** |
| SEG-02 | P1 | El módulo de usuarios no valida jerarquía de perfiles | Confirmado en código | Fase 1 | **Corregido** |
| SEG-08 | P1 | Token de SICOFI expuesto a cualquier sesión | Confirmado en código | Fase 1 | **Corregido** |
| SEG-23 | P1 | Credenciales de producción comentadas en un .env de desarrollo | Confirmado en código | Fase 1 | Parcial |

**Orden:** INF-02 y ERR-04 se resuelven en la fase 0 · SEG-01 y SEG-08 · SEG-03 y SEG-23 · PRU-01, matriz de acceso · SEG-02, SEG-04, SEG-05 y SEG-07 · BD-01 y BD-06 · SEG-06.

**Dependencias:** SEG-06 necesita casos reales del cálculo antes de moverlo. SEG-03 cierra todas las sesiones; conviene hacerlo fuera de horario.

**Termina cuando:**
- La matriz de acceso pasa para los perfiles 1, 2, 3 y sin sesión.
- Los importes calculados en el servidor coinciden al centavo con los actuales en los casos acordados.
- Un seguro certificado no puede perder sus datos de Safelink.
- El perfil 3 conserva todo lo que hoy ve en pantalla.

**Riesgos:** bloquear por error una función que el cliente usa. Se reduce probando cada pantalla del perfil 3 y publicando primero en el ambiente de pruebas.

## Fase 2. Integridad y seguridad

| ID | Prioridad | Hallazgo | Evidencia | Plan | Situación |
|---|---|---|---|---|---|
| BD-02 | P1 | Eliminación física de seguros sin revisar estatus ni factura | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| BD-03 | P1 | Se puede timbrar dos veces o con cliente equivocado | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| BD-04 | P1 | Cancelar un complemento de pago no restaura el saldo | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| BD-05 | P1 | Operaciones de varios pasos sin transacción | Confirmado en código | Fase 2 | Parcial |
| BD-07 | P1 | Carga con dos remolques: el segundo contenedor copia datos del primero | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| ERR-03 | P1 | Llamadas a Safelink y SICOFI sin tiempo límite | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| SEG-09 | P1 | Contraseñas de Safelink guardadas en texto plano | Confirmado en código | Fase 2 | Aceptado sin cambios |
| SEG-10 | P1 | Sin límite de intentos en inicio de sesión y recuperación | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| SEG-11 | P1 | Carga de imágenes y PDF del inicio sin validar contenido | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| SEG-12 | P1 | Dependencias con vulnerabilidades publicadas | Confirmado en código | Fase 2 | Parcial |
| VAL-01 | P1 | Las reglas de captura de un seguro solo existen en el navegador | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| VAL-02 | P1 | Los arreglos recibidos por el API no se validan | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| VAL-03 | P1 | Al editar una carga, "viaje redondo" aparece siempre activado | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| VAL-07 | P1 | Certificar no comprueba el estatus del seguro | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| BD-12 | P2 | Folio de cotización calculado con el último id | Confirmado en código | Fase 2 | **Corregido en fase 2; índice listo en fase 3** |
| ERR-02 | P2 | Correos reportados como enviados aunque el proveedor los rechace | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| ERR-05 | P2 | Enviar dos veces una solicitud a Safelink puede duplicar el borrador | Confirmado en código | Fase 2 | Parcial |
| SEG-14 | P2 | Cambiar la contraseña o cerrar sesión no invalida los tokens emitidos | Confirmado en código | Fase 2 | Parcial |
| SEG-15 | P2 | La IP de la bitácora se puede falsificar | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| SEG-16 | P2 | Datos del usuario insertados sin escapar en el correo a personal SAC | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| SEG-17 | P2 | Contraseña inicial enviada por correo en texto plano | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| SEG-18 | P2 | El secreto de sesión también vive en el frontend | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| VAL-04 | P2 | El IVA de las cotizaciones está fijo en 16 % | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| VAL-05 | P2 | Las cotizaciones integrales se comparan mal al aplicarlas a una carga | Confirmado en código | Fase 2 | **Corregido en fase 2** |

**Orden:** BD-05 primero, porque BD-03 y BD-04 dependen de las transacciones · ERR-03 y ERR-05 · VAL-07, BD-02 y BD-07 · VAL-01 a VAL-05 · el resto de seguridad.

**Termina cuando:**
- Dos peticiones simultáneas no producen dos CFDI.
- Cancelar un complemento deja el saldo correcto.
- Un proveedor lento o caído no deja datos a medias.
- Ninguna contraseña de Safelink se puede leer en la base de datos.
- No hay dependencias de producción con avisos críticos o altos sin justificar.

**Riesgos:** validaciones nuevas que rechacen capturas hoy aceptadas. Se reduce registrando primero los casos, sin bloquear, durante un periodo corto.

## Fase 3. Base de datos e infraestructura

| ID | Prioridad | Hallazgo | Evidencia | Plan | Situación |
|---|---|---|---|---|---|
| BD-08 | P1 | El esquema se sincroniza solo al arrancar | Confirmado en código | Fase 3 | Parcial |
| INF-01 | P1 | La infraestructura de producción no está documentada ni versionada | Pendiente de verificación | Fase 3 | Parcial |
| BD-09 | P2 | Sin llaves foráneas ni relaciones | Confirmado en código | Fase 3 | Pendiente de diagnóstico |
| BD-10 | P2 | Faltan índices en columnas consultadas con frecuencia | Confirmado en código | Fase 3 | Preparado |
| BD-11 | P2 | Importes guardados en punto flotante | Confirmado en código | Fase 3 | Pendiente de diagnóstico |
| BD-13 | P2 | Esquema local distinto de las entidades y tablas sin uso | Confirmado en código | Fase 3 | Parcial |
| INF-03 | P2 | Cambios directos a main sin revisión ni verificación automática | Confirmado en código | Fase 3 | Parcial |
| INF-04 | P2 | Sin punto de salud, métricas ni alertas | Confirmado en código | Fase 3 | Parcial |
| INF-05 | P2 | Configuración sin validar al arrancar | Confirmado en código | Fase 3 | **Corregido en fase 3** |
| INF-06 | P2 | Archivos guardados en el disco del servidor y `uploads` sin excluir de git | Confirmado en código | Fase 3 | Parcial |
| SEG-19 | P2 | Encabezados de seguridad del frontend no configurados en el repositorio | Pendiente de verificación | Fase 3 | **Corregido en fase 3** |

**Orden:** INF-01, INF-03 e INF-05 · BD-13 para comparar con producción · BD-08 · BD-10 · BD-11 · BD-09 al final.

**Termina cuando:**
- Otra persona puede reconstruir el servidor con la guía.
- Cada publicación pasa por verificación automática.
- Los cambios de esquema se revisan antes de llegar a producción.
- Las consultas principales usan índices.

**Riesgos:** los cambios de tipo y las llaves foráneas bloquean tablas y pueden fallar con datos sucios. Se ensayan sobre una copia y se hacen fuera de horario.

## Fase 4. Contrato del API y rendimiento

| ID | Prioridad | Hallazgo | Evidencia | Plan | Situación |
|---|---|---|---|---|---|
| REN-01 | P1 | El catálogo completo de códigos postales se descarga al abrir formularios | Confirmado en código | Fase 4 | **Corregido en fase 4** |
| REN-02 | P1 | Listados sin paginación ni filtro en el servidor | Confirmado en código | Fase 4 | **Corregido en fase 4; falta probar en el navegador** |
| ARQ-01 | P2 | API sin versión ni documentación de contrato | Confirmado en código | Fase 4 | **Corregido en fase 4** |
| ERR-01 | P2 | Sin formato único de respuestas y errores | Confirmado en código | Fase 4 | **Corregido en fase 4** |
| REN-03 | P2 | Páginas pesadas sin carga diferida | Confirmado en código | Fase 4 | **Corregido en fase 4** |
| REN-05 | P2 | Un solo indicador de carga para todas las peticiones | Confirmado en código | Fase 4 | **Corregido en fase 4** |
| REN-06 | P2 | Inicio de sesión en Safelink en cada operación | Confirmado en código | Fase 4 | **Corregido en fase 4** |
| SEG-13 | P2 | Operaciones que modifican datos expuestas con GET | Confirmado en código | Fase 4 | Parcial |
| SEG-20 | P2 | Mensajes de error de terceros devueltos al usuario | Confirmado en código | Fase 4 | **Corregido en fase 4** |
| VAL-06 | P2 | RFC, correo y tipos de texto sin validar de forma uniforme | Confirmado en código | Fase 4 | **Corregido en fase 4** |

**Orden:** ARQ-01 y ERR-01 · REN-01 y REN-05 · REN-02 · SEG-13 y SEG-20 · REN-03, REN-06 y VAL-06.

**Termina cuando:** existe `/api/v1` documentada, la web usa las rutas paginadas y las anteriores siguen disponibles hasta confirmar que nadie las llama.

**Riesgos:** mantener dos versiones más tiempo del necesario. Se fija una fecha de retiro por grupo de rutas.

## Fase 5. Mantenimiento

| ID | Prioridad | Hallazgo | Evidencia | Plan | Situación |
|---|---|---|---|---|---|
| ARQ-02 | P2 | Archivos demasiado grandes con varias responsabilidades | Confirmado en código | Fase 5 | Pendiente: se divide al modificar cada archivo |
| REN-04 | P2 | Stores de Zustand consumidos completos | Confirmado en código | Fase 5 | **Corregido en fase 5** |
| ARQ-03 | P3 | Acceso al API repetido en cada store | Confirmado en código | Fase 5 | Parcial |
| ARQ-04 | P3 | Restos de plantilla y código sin uso | Confirmado en código | Fase 5 | Parcial |
| ARQ-05 | P3 | Tipado débil y formato inconsistente en el backend | Confirmado en código | Fase 5 | Pendiente: requiere un commit aislado |
| ARQ-06 | P3 | Datos de empresa permanecen en el navegador tras cerrar sesión | Confirmado en código | Fase 5 | **Corregido en fase 5** |
| MEM-01 | P3 | Consumo de memoria por catálogos retenidos | Riesgo potencial | Fase 5 | **Corregido en fase 5** |
| MEM-02 | P3 | Casi ninguna petición se cancela al salir de la pantalla | Confirmado en código | Fase 5 | **Corregido en fase 5** |
| REN-07 | P3 | Íconos descargados de un servicio externo | Confirmado en código | Fase 5 | **Corregido en fase 5** |
| SEG-21 | P3 | Consultas SQL con valores interpolados | Confirmado en código | Fase 5 | **Corregido en fase 5** |
| SEG-22 | P3 | Detalles menores de autenticación | Confirmado en código | Fase 5 | **Corregido en fase 5** |

**Termina cuando:** los formularios y servicios grandes están divididos con sus pruebas en verde, y no quedan restos de plantilla.

**Riesgos:** rehacer por gusto. Solo se divide lo que se va a modificar o ya causó errores.

## Fase 6. Preparación móvil

| ID | Prioridad | Hallazgo | Evidencia | Plan | Situación |
|---|---|---|---|---|---|
| MOV-01 | P1 | La autenticación actual no sirve para una app móvil | Confirmado en código | Fase 6 | Pendiente |
| MOV-02 | P2 | Crear, timbrar y pagar no admiten reintento seguro | Confirmado en código | Fase 6 | Pendiente |
| MOV-03 | P2 | Las respuestas mezclan formatos de fecha, número y booleano | Confirmado en código | Fase 6 | Pendiente |

**Termina cuando:** el [checklist](15_CHECKLIST_PREPARACION_FLUTTER.md) está completo en sus bloques obligatorios.

## Condiciones para producción

| Requisito | Fase |
|---|---|
| Respaldo restaurado con éxito | 0 |
| Todos los P0 corregidos y probados | 1 |
| Todos los P1 de seguridad e integridad corregidos | 2 |
| Tiempo límite y conciliación con proveedores | 2 |
| Ambiente de pruebas, verificación automática y alertas | 3 |
| Cambios de esquema controlados | 3 |
| Prueba de carga en ambiente de pruebas | 4 |

Para un sistema que ya está en operación, el mínimo inmediato es completar las fases 0 y 1.

## Qué se necesita autorizar

1. Empezar la fase 0, con acceso de lectura al servidor y a la base de producción.
2. Corregir los 7 P0 y los P1 de la fase 1.
3. Las reglas pendientes: campos editables tras certificar, alcance del perfil 3 en facturas y pagos de una PUE cancelada.
