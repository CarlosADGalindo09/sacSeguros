# 20. Ejecución de la fase 4

Fecha: 11 de diciembre de 2026. Las correcciones están en el código local, **sin publicar**. No se tocó producción ni se modificó el esquema de ninguna base real. Las consultas de diagnóstico solo leyeron la base local de desarrollo.

## Situación

| Tema | Situación |
|---|---|
| API versionada y documentada (ARQ-01) | Terminado, con pruebas |
| Formato único de respuestas y errores en `/api/v1` (ERR-01) | Terminado, con pruebas |
| Errores de terceros sin detalle interno (SEG-20) | Terminado, con pruebas |
| Búsqueda de códigos postales (REN-01) | Terminado, con pruebas; el índice se crea con el SQL de la fase 3 |
| Indicador de carga (REN-05) | Terminado |
| Acciones que modificaban datos con GET (SEG-13) | Rutas nuevas y web migrada; los GET se retiran después |
| Listados paginados (REN-02) | Rutas listas y web migrada (seguros, facturas, cotizaciones y clientes); falta probar en el navegador |
| Carga diferida (REN-03) | Terminado en /seguros y /facturas |
| Token de Safelink (REN-06) | Terminado, con pruebas |
| RFC y correo (VAL-06) | Terminado; antes de publicar hay que ejecutar un diagnóstico |

## Qué cambia

| Para quién | Cambio |
|---|---|
| Usuarios | El código postal se busca mientras se escribe, **por el inicio del código** (antes también encontraba códigos que lo contenían en medio) |
| Usuarios | Un RFC con formato incorrecto se rechaza al dar de alta o editar un cliente y al dar de alta un beneficiario |
| Usuarios | Un error interno muestra un mensaje genérico con número de seguimiento, en lugar del texto técnico |
| Usuarios | /seguros y /facturas abren más rápido; un formulario puede tardar un instante la primera vez que se abre |
| Quien desarrolla la app móvil | `/api/v1` con formato único, `X-Request-Id`, listados paginados y documentación en `/api/docs` |
| Quien opera el servidor | `TOKEN_SAFELINK_CACHE_SEGUNDOS` y `DOCUMENTACION_API`, ambas opcionales (en [backend/.env.example](../../backend/.env.example)) |

Las rutas sin versión (`/api/...`) responden igual que antes: la web actual no depende de `/api/v1`.

## Dependencia nueva

`@nestjs/swagger` 11.4.8 genera la documentación OpenAPI a partir de los controladores y DTO existentes; es el módulo oficial de Nest y es compatible con Nest 11. Solo agregó paquetes, sin cambiar las versiones de los que ya había. Trae una analítica de instalación (Scarf) que se apagó en `package.json` (`scarfSettings.enabled: false`). `npm audit` sigue con los mismos 10 avisos que antes de instalarla.

## Correcciones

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

### Detalle

| ID | Archivos principales |
|---|---|
| ARQ-01, ERR-01 | [configurar-aplicacion.ts](../../backend/src/api/configurar-aplicacion.ts), [contexto-peticion.ts](../../backend/src/api/contexto-peticion.ts), [formato-v1.ts](../../backend/src/api/v1/formato-v1.ts), [filtro-errores.ts](../../backend/src/api/v1/filtro-errores.ts), [respuesta-v1.interceptor.ts](../../backend/src/api/v1/respuesta-v1.interceptor.ts), [validacion.pipe.ts](../../backend/src/api/validacion.pipe.ts), [documentacion.ts](../../backend/src/api/documentacion.ts), [http.ts](../../frontend/src/lib/http.ts) |
| SEG-20 | [throw-error.service.ts](../../backend/src/utils/throw-error.service.ts), [error-para-usuario.ts](../../backend/src/utils/error-para-usuario.ts) |
| SEG-13 | Controladores de seguros, facturas, clientes, cotizaciones y beneficiarios; stores de la web de esos módulos |
| REN-01 | [codigo-postal.service.ts](../../backend/src/codigo-postal/codigo-postal.service.ts), [useBusquedaCodigoPostal.ts](../../frontend/src/hooks/useBusquedaCodigoPostal.ts) |
| REN-02 | [paginacion.ts](../../backend/src/api/paginacion.ts) y el método `listado` de los servicios de seguros, facturas, cotizaciones y clientes; en la web [listado-paginado.ts](../../frontend/src/lib/listado-paginado.ts), [use-tabla-servidor.ts](../../frontend/src/app/components/tabla-sac/use-tabla-servidor.ts) y las cuatro pantallas |
| REN-03 | Páginas de [seguros](../../frontend/src/app/%28DashboardLayout%29/seguros/page.tsx) y [facturas](../../frontend/src/app/%28DashboardLayout%29/facturas/page.tsx) |
| REN-05 | [indicador-carga.ts](../../frontend/src/lib/indicador-carga.ts), [modal-loading.tsx](../../frontend/src/app/components/modal-loading/modal-loading.tsx) |
| REN-06 | [get-token-safelink.service.ts](../../backend/src/utils/get-token-safelink.service.ts) |
| VAL-06 | [validadores.ts](../../backend/src/utils/validadores.ts), [validaciones.ts](../../frontend/src/lib/validaciones.ts), [01_rfc_diagnostico.sql](../../backend/sql/fase4/01_rfc_diagnostico.sql) |

### Rutas nuevas

| Ruta nueva | Sustituye a (se conserva por ahora) |
|---|---|
| `PATCH /api/seguros/fijar/:id` | `GET /api/seguros/fijar/:id` |
| `PATCH /api/seguros/monitoreo-satelital/:id` | `GET /api/seguros/monitoreo-satelital/:id` |
| `POST /api/seguros/send-safelink/:id` | `GET /api/seguros/send-safelink/:id` |
| `POST /api/facturas/solicitar-factura?ids=` | `GET /api/facturas/solicitar-factura?ids=` |
| `POST /api/facturas/procesar-facturas-pue?ids=` | `GET /api/facturas/procesar-facturas-pue?ids=` |
| `PATCH /api/facturas/fijar/:id` | `GET /api/facturas/fijar/:id` |
| `PATCH /api/clientes/bloqueo/:id` | `GET /api/clientes/bloqueo/:id` |
| `POST /api/cotizaciones/send-mail/:id` | `GET /api/cotizaciones/send-mail/:id` |
| `PATCH /api/beneficiarios/deducible-safelink/:id` | `GET /api/beneficiarios/deducible-safelink/:id` |
| `GET /api/{seguros,facturas,cotizaciones,clientes}/listado` | Los listados completos en las tablas de la web; las rutas anteriores se conservan (otras pantallas y formularios las usan) |
| `GET /api/cotizaciones/resumen-estatus` | El conteo por estatus que la web hacía con el listado completo |
| `GET /api/codigo-postal/buscar?q=` | Ninguna: `GET /api/codigo-postal` sigue |

Las rutas nuevas pasan por los mismos permisos que las anteriores y, al ser PATCH o POST, ahora quedan en la bitácora.

## Pruebas

| Prueba | Resultado |
|---|---|
| Contrato de `/api/v1`: formato de éxito y error, `X-Request-Id`, validación por campo, error 500 sin detalle, OpenAPI solo con `/api/v1` | 7 pruebas pasan; las rutas sin versión conservan su formato |
| Mensajes de error de proveedores (SEG-20) | 4 unitarias pasan |
| Matriz de acceso: cada ruta también en `/api/v1`; las rutas nuevas con los mismos permisos | Pasa |
| Búsqueda de códigos postales | 2 pruebas pasan |
| Listados paginados: total, orden igual al listado completo, filtros, `%` como texto, alcance del perfil 3, parámetros inválidos, origen de facturas, registro completo en clientes y cotizaciones, resumen de cotizaciones | 8 pruebas pasan |
| Token de Safelink: reutilización, margen de vencimiento, sin vencimiento, apagado, contraseña distinta, peticiones simultáneas, error | 5 unitarias pasan |
| RFC y correo: formatos válidos e inválidos, número en el correo, vacío permitido | 3 unitarias y 1 completa pasan |
| Todas las suites | Backend: 61 unitarias y 206 completas pasan; `tsc` sin errores. Frontend: `tsc` sin errores |

**Sin probar todavía:** las pantallas en el navegador (formularios con carga diferida, búsqueda de códigos postales, botones que ahora usan PATCH o POST) y la verificación automática en GitHub.

## Decisiones tomadas en esta fase

- **REN-02: web migrada (autorizado el 2026-12-11).** Las tablas de seguros, facturas, cotizaciones y clientes piden solo la página visible. En seguros, las acciones que usan el registro completo (editar, vista previa, correo, certificar, aviso de monitoreo) lo piden al servidor al abrirse. Cambios visibles: ya no se ordena por columna (ordenar solo la página sería engañoso); la búsqueda espera a que se deje de escribir; en cotizaciones el perfil 2 ve todas desde que entra (antes solo las suyas hasta hacer cualquier acción); la búsqueda de cotizaciones ya no revisa todas las columnas, solo folio, cliente, contacto, correo, mercancía y usuario.
- **El RFC de la empresa no se endureció.** En la base local tiene un valor de relleno; validarlo impediría guardar la configuración de la empresa hasta corregirlo.
- **Los GET de SEG-13 se conservan.** Se retiran cuando el registro del servidor muestre que ya nadie los llama.

## Pendiente de verificación

- ~~`genDraft` usa `API_KEY_PRUEBAS_SAFELINK`~~: confirmado el 2026-12-11 que es intencional. No se cambia.
- ~~Cuánto dura el token de Safelink~~: confirmado el 2026-12-11, dura 1 hora.

## Para ti, en orden

1. Antes de publicar, ejecutar [01_rfc_diagnostico.sql](../../backend/sql/fase4/01_rfc_diagnostico.sql) en producción (solo lee) y corregir los clientes que aparezcan; si no, no se podrán editar.
2. Probar en el navegador: alta y edición de cliente, beneficiario y empresa (código postal); fijar, monitoreo, enviar a Safelink y solicitar factura en /seguros; fijar y marcar PUE en /facturas; bloquear cliente; enviar cotización; activar el deducible.
3. Después de publicar, revisar en la bitácora o el registro de Nginx que nadie llame a los GET de la tabla de rutas nuevas y avisar para retirarlos.
4. Probar en el navegador las cuatro tablas (REN-02): cambiar de página y tamaño, cada filtro, y en cada pantalla las acciones de la fila (en seguros: editar, vista previa, correo, datos complementarios, certificar, monitoreo, seleccionar para facturar en varias páginas).
