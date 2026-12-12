# 01. Resumen ejecutivo

> **Este documento describe el sistema antes de las correcciones.** Las fases 1, 2 y 4, y parte de la 3 y de la 5, ya están corregidas en el código y falta publicarlas. Lo hecho y lo pendiente está en [17_EJECUCION_FASES_0_Y_1.md](17_EJECUCION_FASES_0_Y_1.md), [18_EJECUCION_FASE_2.md](18_EJECUCION_FASE_2.md), [19_EJECUCION_FASE_3.md](19_EJECUCION_FASE_3.md) [20_EJECUCION_FASE_4.md](20_EJECUCION_FASE_4.md) y [21_EJECUCION_FASE_5.md](21_EJECUCION_FASE_5.md).

Auditoría de SAC (frontend Next.js, backend NestJS y base de datos). Fecha: 11 de diciembre de 2026. Versión revisada: commit `e0b525a` más los cambios locales de términos y condiciones.

## Conclusión

SAC es funcional y cubre el proceso completo: cotizar, asegurar, certificar, facturar, cobrar y pagar comisiones. Compila sin errores y tiene módulos recientes bien hechos, como reportes, comisiones, facturas libres y bitácora.

**No se recomienda darlo por listo para producción sin corregir antes los 7 hallazgos P0.** Si ya está en uso, conviene atenderlos de inmediato. El problema de fondo es uno: muchas reglas de acceso y de precio solo existen en la pantalla. Quien tenga una sesión puede llamar al API directamente y saltárselas.

Los problemas P0 son acotados. La mayoría se resuelve con validaciones en el servidor, sin rediseñar el sistema ni cambiar lo que ve el usuario.

## Hallazgos

Se documentaron **73 hallazgos**: 7 P0, 26 P1, 31 P2 y 9 P3.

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

### Los 7 que no deben esperar

| ID | Qué puede pasar |
|---|---|
| SEG-01 | Cualquier usuario, incluso de un cliente, puede crear una cuenta de administrador. |
| SEG-03 | El secreto que firma las sesiones está en el historial de git. Falta confirmar si producción usa el mismo. |
| SEG-04 | Un usuario de un cliente puede leer seguros, facturas, RFC y costos de todos los clientes. |
| SEG-05 | Un usuario de un cliente puede cambiar cuotas, bloquear clientes o editar los datos fiscales de la empresa. |
| SEG-06 | El servidor guarda el precio y el estatus que mande el navegador, sin recalcular. |
| SEG-07 | Un usuario de un cliente puede timbrar, cancelar o marcar facturas como pagadas. |
| BD-01 | Editar un seguro ya certificado borra su número de operación y su vínculo con Safelink. |

BD-01 es el único que ocurre en un uso normal, sin mala intención: basta con que el personal de SAC use el botón Editar.

## Estado por área

| Área | Nivel | Motivo principal |
|---|---|---|
| Funcionalidad | Bueno | Cubre el proceso de negocio completo. |
| Arquitectura | Aceptable | Módulos claros, pero algunos archivos concentran demasiado: un formulario tiene 4,807 líneas. |
| Seguridad | **Insuficiente** | Autenticación razonable; autorización incompleta en el servidor. |
| Rendimiento | Aceptable hoy | Sin problemas con el volumen actual. No hay paginación y un catálogo pesa 20.6 MB. |
| Estabilidad | Regular | Operaciones de dinero sin transacción y llamadas externas sin tiempo límite. |
| Base de datos | Regular | Sin llaves foráneas, pocos índices y esquema que se modifica solo al arrancar. |
| Pruebas | **Insuficiente** | Una sola suite, con 18 pruebas. |
| Infraestructura | **No verificable** | No hay configuración ni evidencia de respaldos en el repositorio. |
| Preparación para móvil | Baja | El API exige cookie y las reglas viven en el navegador. |

## Qué está bien y debe conservarse

- Contraseñas con bcrypt, cookie `httpOnly` con `SameSite=Strict` y mensajes de acceso que no revelan qué correos existen.
- En cada petición se comprueba que el usuario siga activo y cuál es su perfil vigente.
- Recuperación de contraseña con enlace de un solo uso que vence a los 30 minutos.
- Comisiones y facturas libres: cálculo en el servidor, transacción e índice único contra pagos dobles.
- Validación del saldo, el cliente y el estatus al registrar complementos de pago.
- Bitácora con errores, dirección IP y ocultamiento de datos sensibles.
- Constancias fiscales guardadas fuera de la carpeta pública.
- Manejo de errores del frontend centralizado y cierre de sesión consistente.

## Nivel de preparación para producción

| Requisito | Estado |
|---|---|
| Compila frontend y backend | Cumple |
| Autorización en el servidor | No cumple (SEG-01, SEG-02, SEG-04 a SEG-07) |
| Secretos protegidos | No cumple (SEG-03, SEG-09, SEG-23) |
| Integridad de facturación | Parcial (BD-03, BD-04, BD-05) |
| Respaldos y restauración probada | Sin evidencia (INF-02) |
| Pruebas de los flujos críticos | No cumple (PRU-01) |
| Monitoreo y alertas | Sin evidencia (INF-04) |

## Recomendaciones, en orden

1. Confirmar que existe un respaldo que se pueda restaurar.
2. Rotar el secreto de sesión y retirar los endpoints `auth/register` y `proceso/:id`.
3. Corregir los P0 de autorización y la edición de seguros certificados, cada uno con su prueba.
4. Asegurar la facturación: transacciones, doble timbrado y saldos al cancelar.
5. Preparar un ambiente de pruebas y verificación automática antes de cada despliegue.
6. Después, abrir la versión `/api/v1` para web y móvil. **No conviene empezar la app Flutter antes de terminar las fases 1 y 2.**

El orden detallado está en [16_PLAN_DE_IMPLEMENTACION.md](16_PLAN_DE_IMPLEMENTACION.md).

## Decisiones que necesita tomar la dirección

| Decisión | Por qué importa | Recomendación |
|---|---|---|
| Qué campos se pueden editar después de certificar | Define la corrección de BD-01 | Ninguno que altere la póliza; solo observaciones y datos de contacto |
| Si el cliente puede seguir solicitando factura desde su cuenta | Define el alcance de SEG-07 | Conservarlo, pero sin timbrar, cancelar ni marcar pagos |
| Qué pasa con los pagos de una factura PUE cancelada | Define BD-04 | Anularlos junto con la factura |
| Sincronización automática del esquema en producción | Riesgo de perder columnas (BD-08) | Mantenerla en desarrollo y apagarla en producción |

## Alcance y límites

- Se leyó el código del backend y del frontend, se compiló una copia del frontend, se ejecutaron las pruebas existentes, `npm audit`, ESLint y knip, y se consultó la base de datos **local** solo con lecturas.
- **No se levantó el backend**, porque al arrancar modificaría el esquema. Por eso los hallazgos de autorización están confirmados leyendo el código, no explotándolos en vivo.
- No se accedió a producción, ni a Nginx, ni a Safelink, ni a SICOFI. Lo que depende de ellos aparece como "pendiente de verificación".
- No se modificó código, configuración, dependencias ni datos.

## Documentos

| Documento | Contenido |
|---|---|
| [17_EJECUCION_FASES_0_Y_1.md](17_EJECUCION_FASES_0_Y_1.md) | Correcciones hechas, pruebas y tareas pendientes en el servidor |
| [18_EJECUCION_FASE_2.md](18_EJECUCION_FASE_2.md) | Fase 2: correcciones, pruebas y decisiones |
| [19_EJECUCION_FASE_3.md](19_EJECUCION_FASE_3.md) | Avance de la fase 3: base de datos e infraestructura |
| [20_EJECUCION_FASE_4.md](20_EJECUCION_FASE_4.md) | Fase 4: API versionada, rendimiento y validaciones |
| [21_EJECUCION_FASE_5.md](21_EJECUCION_FASE_5.md) | Fase 5: mantenimiento (SQL parametrizado, autenticación, íconos locales, selectores) |
| [02](02_ARQUITECTURA_ACTUAL.md) | Arquitectura actual y diagramas |
| [03](03_AUDITORIA_SEGURIDAD.md) | Seguridad |
| [04](04_AUDITORIA_RENDIMIENTO.md) | Rendimiento y memoria |
| [05](05_AUDITORIA_CALIDAD_Y_ERRORES.md) | Calidad, validaciones, errores y pruebas |
| [06](06_AUDITORIA_BASE_DE_DATOS.md) | Base de datos |
| [07](07_AUDITORIA_INFRAESTRUCTURA.md) | Infraestructura |
| [08](08_INVENTARIO_MODULOS_WEB.md) | Inventario de módulos web |
| [09](09_INVENTARIO_API.md) | Inventario del API: 198 endpoints |
| [10](10_REGLAS_DE_NEGOCIO.md) | Reglas de negocio |
| [11](11_PLAN_FUTURA_APP_FLUTTER.md) | Plan de la app Flutter |
| [12](12_MAPEO_WEB_FLUTTER.md) | Mapeo de web a Flutter |
| [13](13_CONTRATOS_API_MOVIL.md) | Contratos del API para móvil |
| [14](14_BACKLOG_CORRECCIONES.md) | Backlog de correcciones |
| [15](15_CHECKLIST_PREPARACION_FLUTTER.md) | Checklist previo a Flutter |
| [16](16_PLAN_DE_IMPLEMENTACION.md) | Plan de implementación |
