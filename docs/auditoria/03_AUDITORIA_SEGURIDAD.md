# 03. Auditoría de seguridad

> **Este documento describe el sistema antes de las correcciones.** Las fases 1, 2 y 4, y parte de la 3 y de la 5, ya están corregidas en el código y falta publicarlas. Lo hecho y lo pendiente está en [17_EJECUCION_FASES_0_Y_1.md](17_EJECUCION_FASES_0_Y_1.md), [18_EJECUCION_FASE_2.md](18_EJECUCION_FASE_2.md), [19_EJECUCION_FASE_3.md](19_EJECUCION_FASE_3.md) [20_EJECUCION_FASE_4.md](20_EJECUCION_FASE_4.md) y [21_EJECUCION_FASE_5.md](21_EJECUCION_FASE_5.md).

La autenticación de SAC es razonable. **La autorización no lo es:** el servidor confirma quién es el usuario, pero en muchos endpoints no comprueba si puede ver o hacer lo que pide. La pantalla oculta esas opciones; el API no las bloquea.

## Cómo se comprobó

Se siguió cada endpoint desde el controlador hasta la consulta SQL y se comparó con lo que hace la pantalla. "Confirmado en código" significa que no existe ninguna validación en ese recorrido. **No se explotó ningún hallazgo en vivo**, porque levantar el backend modificaría el esquema de la base de datos. La columna "Cómo comprobarlo" indica la prueba a hacer en un ambiente aislado.

## Hallazgos

| ID | Prioridad | Hallazgo | Evidencia | Plan | Situación |
|---|---|---|---|---|---|
| SEG-01 | P0 | Cualquier sesión puede crear un usuario administrador | Confirmado en código | Fase 1 | **Corregido** |
| SEG-03 | P0 | El secreto que firma las sesiones está en el historial de git | Confirmado en código | Fase 1 | Pendiente en el servidor |
| SEG-04 | P0 | Un usuario del cliente puede leer la información de todos los clientes | Confirmado en código | Fase 1 | **Corregido** |
| SEG-05 | P0 | Un usuario del cliente puede modificar datos de otros clientes y de la empresa | Confirmado en código | Fase 1 | **Corregido** |
| SEG-06 | P0 | El servidor acepta del navegador el precio y el estatus del seguro | Confirmado en código | Fase 1 | **Corregido** |
| SEG-07 | P0 | Un usuario del cliente puede timbrar, cancelar y marcar facturas como pagadas | Confirmado en código | Fase 1 | **Corregido** |
| SEG-02 | P1 | El módulo de usuarios no valida jerarquía de perfiles | Confirmado en código | Fase 1 | **Corregido** |
| SEG-08 | P1 | Token de SICOFI expuesto a cualquier sesión | Confirmado en código | Fase 1 | **Corregido** |
| SEG-09 | P1 | Contraseñas de Safelink guardadas en texto plano | Confirmado en código | Fase 2 | Aceptado sin cambios |
| SEG-10 | P1 | Sin límite de intentos en inicio de sesión y recuperación | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| SEG-11 | P1 | Carga de imágenes y PDF del inicio sin validar contenido | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| SEG-12 | P1 | Dependencias con vulnerabilidades publicadas | Confirmado en código | Fase 2 | Parcial |
| SEG-23 | P1 | Credenciales de producción comentadas en un .env de desarrollo | Confirmado en código | Fase 1 | Parcial |
| SEG-13 | P2 | Operaciones que modifican datos expuestas con GET | Confirmado en código | Fase 4 | Parcial |
| SEG-14 | P2 | Cambiar la contraseña o cerrar sesión no invalida los tokens emitidos | Confirmado en código | Fase 2 | Parcial |
| SEG-15 | P2 | La IP de la bitácora se puede falsificar | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| SEG-16 | P2 | Datos del usuario insertados sin escapar en el correo a personal SAC | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| SEG-17 | P2 | Contraseña inicial enviada por correo en texto plano | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| SEG-18 | P2 | El secreto de sesión también vive en el frontend | Confirmado en código | Fase 2 | **Corregido en fase 2** |
| SEG-19 | P2 | Encabezados de seguridad del frontend no configurados en el repositorio | Pendiente de verificación | Fase 3 | **Corregido en fase 3** |
| SEG-20 | P2 | Mensajes de error de terceros devueltos al usuario | Confirmado en código | Fase 4 | **Corregido en fase 4** |
| SEG-21 | P3 | Consultas SQL con valores interpolados | Confirmado en código | Fase 5 | Pendiente |
| SEG-22 | P3 | Detalles menores de autenticación | Confirmado en código | Fase 5 | Pendiente |

## Vulnerabilidades confirmadas en código

### SEG-01 · P0 · Cualquier sesión puede crear un usuario administrador

**Estado:** Confirmado en código. **Categoría:** SECURITY. **Plan:** Fase 1. **Situación:** Corregido.

- **Avance:** Se retiraron la ruta, el servicio y el DTO. Las altas solo se hacen en el módulo de usuarios.
- **Dónde:** `auth/auth.controller.ts:23-27`; `auth/auth.service.ts:38-61`; `auth/dto/register-auth.dto.ts` (líneas del código auditado, antes de corregir)
- **Problema:** `POST /api/auth/register` solo exige `JwtAuthGuard`. El cuerpo acepta `idPerfilU` y el servicio lo guarda sin comparar el perfil de quien llama.
- **Riesgo:** Un usuario del cliente (perfil 3) puede crear una cuenta con `idPerfilU: 1` y entrar con ella.
- **Consecuencias:** Control total: clientes, facturas, importes, usuarios y configuración. La pantalla no usa este endpoint, por lo que el abuso pasaría inadvertido.
- **Solución recomendada:** Retirar el endpoint (el frontend usa `POST /api/usuarios`). Si algo externo lo necesita, protegerlo con `PermisoGuard` y la regla de jerarquía de SEG-02.
- **Cómo comprobarlo:** En pruebas, llamar al endpoint con sesión de perfil 3. El código actual lo permite; debe responder 403 o 404.

### SEG-03 · P0 · El secreto que firma las sesiones está en el historial de git

**Estado:** Confirmado en código. **Categoría:** SECURITY. **Plan:** Fase 1. **Situación:** Pendiente en el servidor.

- **Avance:** Rotar el secreto requiere cambiarlo a la vez en backend y frontend de producción. Pasos en el documento 17.
- **Dónde:** frontend/.env en los commits 0ed0c4d, 8a97e4c y e5edea3 (retirado en 9bb0eb1); [auth/jwt.constants.ts](../../backend/src/auth/jwt.constants.ts); [frontend/src/middleware.ts:26](../../frontend/src/middleware.ts#L26)
- **Problema:** `SECRET_JWT` se versionó dentro de `frontend/.env` y sigue en el historial. Se comparó, sin mostrarlo, con el `.env` local actual: es el mismo valor.
- **Riesgo:** Quien tenga el repositorio o una copia puede firmar un token válido para cualquier usuario activo, si producción usa ese valor.
- **Consecuencias:** Suplantación de cualquier usuario sin conocer su contraseña. **Pendiente de verificar:** si producción usa el mismo valor y si el repositorio es privado.
- **Solución recomendada:** Generar un secreto nuevo por ambiente y cambiarlo a la vez en backend y frontend (cerrará todas las sesiones). Revisar el resto de valores del archivo versionado. Reescribir el historial es opcional; rotar no lo es.
- **Cómo comprobarlo:** Comparar por hash el secreto de producción con el del historial, sin imprimir valores. Tras rotar, un token anterior debe responder 401.

### SEG-04 · P0 · Un usuario del cliente puede leer la información de todos los clientes

**Estado:** Confirmado en código. **Categoría:** SECURITY. **Plan:** Fase 1. **Situación:** Corregido.

- **Avance:** Los listados generales y el dashboard son solo para personal. `GET /clientes/:id` y `GET /beneficiarios/:id` usan el usuario de la sesión cuando es perfil 3.
- **Dónde:** `seguros/seguros.controller.ts:29`; `facturas/facturas.controller.ts:113`; `cotizaciones/cotizaciones.controller.ts:26,31,36`; `clientes/clientes.controller.ts:19,24,29,34`; `beneficiarios/beneficiarios.controller.ts:59,64`; `domicilio-cliente/domicilio-cliente.controller.ts:18`; `usuarios/usuarios.controller.ts:49`; `dashboard/dashboard.controller.ts:11-61` (líneas del código auditado, antes de corregir)
- **Problema:** Los listados generales solo piden sesión. Otros reciben de la URL el id de usuario, cliente o cliente base y no comprueban que pertenezca a quien llama. La separación por cliente depende de qué endpoint elige la pantalla.
- **Riesgo:** Con una sesión de perfil 3 y las herramientas del navegador se obtienen seguros, facturas, cotizaciones, RFC, correos, domicilios, cuotas y costos de otros clientes, y las cuentas de usuario del sistema.
- **Consecuencias:** Exposición de datos fiscales y comerciales entre clientes que pueden ser competidores, con posible incumplimiento de la ley de protección de datos.
- **Solución recomendada:** Para perfil 3, el servidor debe filtrar siempre por el `idEmpresaU` del usuario de la sesión. Donde el listado es de uso interno, responder 403. Extender `AccesoClienteGuard` a `cliente` y `beneficiario`.
- **Cómo comprobarlo:** Con sesión de perfil 3: `GET /api/seguros`, `/api/facturas`, `/api/clientes`, `/api/clientes/{idDeOtroUsuario}`, `/api/dashboard/cliente-mayor`.

### SEG-05 · P0 · Un usuario del cliente puede modificar datos de otros clientes y de la empresa

**Estado:** Confirmado en código. **Categoría:** SECURITY. **Plan:** Fase 1. **Situación:** Corregido.

- **Avance:** Los catálogos, la empresa y el inicio solo los modifica el personal. El perfil 3 conserva sus clientes, domicilios y beneficiarios, con validación de propiedad. Ve las cuotas, los costos, los distribuidores y los comisionistas de sus clientes, pero solo el personal los cambia.
- **Dónde:** `clientes/clientes.service.ts:91-135,137-161,163`; `beneficiarios/beneficiarios.service.ts:185,222,288`; `empresa/empresa.controller.ts:18`; `home/home.controller.ts:16,53,99,105`; `CRUD de catálogos y asignaciones (ver 09_INVENTARIO_API.md)` (líneas del código auditado, antes de corregir)
- **Problema:** Las escrituras de clientes, beneficiarios, domicilios, asignaciones, empresa, inicio y catálogos solo exigen sesión. Además, `clientes.update` reasigna el cliente editado al cliente base del usuario de perfil 3 que lo edita.
- **Riesgo:** Un usuario externo puede cambiar cuotas y costos mínimos, bloquear clientes, apropiarse de un cliente ajeno o alterar los datos fiscales y el IVA de la empresa.
- **Consecuencias:** Alteración de precios, facturación incorrecta y bloqueo de operación.
- **Solución recomendada:** Validar propiedad en clientes, beneficiarios y domicilios para perfil 3. Restringir a personal SAC empresa, inicio, bloqueo, comisionistas, distribuidores y catálogos.
- **Cómo comprobarlo:** Con perfil 3: `PATCH /api/clientes/{ajeno}`, `GET /api/clientes/bloqueo/{ajeno}`, `PATCH /api/empresa/1`.
- **Nota:** Ya se decidió que los permisos de perfiles solo controlen el menú. Esta corrección no cambia esa decisión: separa usuarios externos de internos, sin imponer permisos por módulo al personal SAC.

### SEG-06 · P0 · El servidor acepta del navegador el precio y el estatus del seguro

**Estado:** Confirmado en código. **Categoría:** SECURITY. **Plan:** Fase 1. **Situación:** Corregido.

- **Avance:** El servidor calcula importes, IVA, cuota mínima y estatus con la fórmula de la pantalla. Solo recibe lo capturado y el total mostrado, para compararlo.
- **Dónde:** `seguros/seguros.service.ts:1415-1491`; `seguros/dto (SaveCalculoDto)`; `seguros/seguros.controller.ts:218`; `frontend/…/seguros/components/form-certificado-mercancia-safe.tsx`; `frontend/…/seguros/components/form-certificado-contenedor-safe.tsx` (líneas del código auditado, antes de corregir)
- **Problema:** `PATCH /api/seguros/save-calculos/:id` copia con `Object.assign` subtotal, IVA, total, cuota e `idEstatusSeg`. No los recalcula, no revisa el estatus previo ni si ya hay factura, y no bloquea al perfil 3. Solo se valida el costo del monitoreo satelital.
- **Riesgo:** Se puede fijar cualquier importe en un seguro, incluso facturado, o saltar a "pagado". Un usuario del cliente puede hacerlo con los seguros de su cliente base.
- **Consecuencias:** Facturas timbradas con importes manipulados, diferencias entre seguro y factura y comisiones mal calculadas.
- **Solución recomendada:** Calcular en el servidor con cuota, cotización, costos mínimos e IVA de empresa, y recibir solo la cuota o cotización elegida. Permitirlo en estatus 2 (y 3 sin factura), únicamente a personal SAC. El servidor asigna el estatus.
- **Cómo comprobarlo:** En pruebas, enviar `totalClienteSeg: 1` y `idEstatusSeg: 5` a un seguro certificado.

### SEG-07 · P0 · Un usuario del cliente puede timbrar, cancelar y marcar facturas como pagadas

**Estado:** Confirmado en código. **Categoría:** SECURITY. **Plan:** Fase 1. **Situación:** Corregido.

- **Avance:** Timbrar, cancelar, aplicar pagos, marcar como pagada, eliminar y solicitar facturas son solo para personal.
- **Dónde:** `facturas/facturas.controller.ts:29,35,60,66,83`; `facturas/facturas.service.ts:240,330,488,826,924`; `frontend/…/facturas/page.tsx:286,317,582` (líneas del código auditado, antes de corregir)
- **Problema:** `AccesoClienteGuard` comprueba, a lo sumo, que la factura sea de su cliente; no que el perfil pueda ejecutar la operación. `POST /facturas`, `/facturas/seguros` y `/facturas/complemento-pago` ni siquiera validan propiedad. La pantalla oculta los botones; el API no los bloquea.
- **Riesgo:** Un cliente puede marcar como pagada su propia deuda, cancelar un CFDI ante el SAT o timbrar a nombre de otro cliente.
- **Consecuencias:** Efectos fiscales reales y difíciles de revertir, además de cartera falseada.
- **Solución recomendada:** Bloquear perfil 3 en el servidor, como ya se hace en `solicitud-libre`. Aplicar una sola regla reutilizable a timbrar, complemento, cancelar, PUE y eliminar.
- **Cómo comprobarlo:** Con perfil 3 y SICOFI simulado: `GET /api/facturas/procesar-facturas-pue?ids=` y `POST /api/facturas/cancelar`.

### SEG-02 · P1 · El módulo de usuarios no valida jerarquía de perfiles

**Estado:** Confirmado en código. **Categoría:** SECURITY. **Plan:** Fase 1. **Situación:** Corregido.

- **Avance:** Solo un administrador crea, edita, desactiva o nombra administradores, y nadie cambia su propio perfil. PERSONAL SAC sigue gestionando los perfiles 2 y 3.
- **Dónde:** `usuarios/usuarios.service.ts:21-78`; `usuarios/usuarios.controller.ts:23,69,87`; `frontend/…/configuracion/usuarios/page.tsx:106`; `frontend/…/configuracion/usuarios/components/form-usuario.tsx:291` (líneas del código auditado, antes de corregir)
- **Problema:** Quien tenga el permiso `/configuracion/usuarios` (PERSONAL SAC lo tiene por defecto) puede mandar cualquier `idPerfilU` y cambiar la contraseña de cualquier usuario. Solo la pantalla oculta esas acciones sobre administradores.
- **Riesgo:** Personal interno puede ascenderse a administrador o tomar la cuenta de uno.
- **Consecuencias:** La separación entre PERSONAL SAC y ADMINISTRADOR no existe en el servidor.
- **Solución recomendada:** En `create`, `update` y `remove`: rechazar con 403 si quien llama no es perfil 1 y el usuario destino, o el perfil solicitado, es 1. Impedir además que alguien cambie su propio perfil.
- **Cómo comprobarlo:** Con sesión de perfil 2: `PATCH /api/usuarios/{idAdmin}` con `passwordU` y `POST /api/usuarios` con `idPerfilU: 1`.

### SEG-08 · P1 · Token de SICOFI expuesto a cualquier sesión

**Estado:** Confirmado en código. **Categoría:** SECURITY. **Plan:** Fase 1. **Situación:** Corregido.

- **Avance:** Se retiró la ruta. La tabla se conserva porque la usa el servicio de SICOFI.
- **Dónde:** `proceso/proceso.controller.ts:12`; `proceso/proceso.service.ts:13-15`; `proceso/entities/proceso.entity.ts` (líneas del código auditado, antes de corregir)
- **Problema:** `GET /api/proceso/:id` devuelve la fila completa, con `tokenSicofi`. El frontend no lo usa.
- **Riesgo:** Cualquier usuario puede obtener el token del proveedor de timbrado mientras esté vigente.
- **Consecuencias:** Posible consulta, timbrado o cancelación directa en SICOFI, según lo que permita ese token.
- **Solución recomendada:** Quitar la ruta y conservar el uso interno.
- **Cómo comprobarlo:** Llamar al endpoint con cualquier sesión.

### SEG-09 · P1 · Contraseñas de Safelink guardadas en texto plano

**Estado:** Confirmado en código. **Categoría:** SECURITY. **Plan:** Fase 2. **Situación:** Aceptado sin cambios.

- **Avance:** Decisión del 11/12/2026: la contraseña de Safelink se queda como está, sin cifrar. Cifrarla exigía ampliar la columna (35 caracteres), un cambio de esquema. Se confirmó que no sale en ninguna respuesta del API ni en la bitácora.
- **Dónde:** [usuarios/entities/usuarios.entity.ts](../../backend/src/usuarios/entities/usuarios.entity.ts) (contrasenaSafelinkU); [usuarios/usuarios.service.ts:137-149](../../backend/src/usuarios/usuarios.service.ts#L137); [utils/get-token-safelink.service.ts:61-73](../../backend/src/utils/get-token-safelink.service.ts#L61)
- **Problema:** La contraseña de Safelink de cada usuario se guarda y se lee sin cifrar. En la BD local, 6 de 8 usuarios tienen valor.
- **Riesgo:** Un respaldo filtrado o un acceso de solo lectura a la BD entrega credenciales válidas de un tercero.
- **Consecuencias:** Operaciones en Safelink a nombre del personal de SAC.
- **Solución recomendada:** Cifrado reversible AES-256-GCM con la llave fuera de la BD, porque el sistema debe reutilizar el valor. Si Safelink ofrece cuenta de servicio o token por usuario, es preferible.
- **Cómo comprobarlo:** Consultar la columna en una BD de pruebas: debe verse cifrada y el inicio de sesión en Safelink debe funcionar.

### SEG-10 · P1 · Sin límite de intentos en inicio de sesión y recuperación

**Estado:** Confirmado en código. **Categoría:** SECURITY. **Plan:** Fase 2. **Situación:** Corregido en fase 2.

- **Avance:** Inicio de sesión: 10 intentos fallidos por correo y 30 por IP en 15 minutos; después responde 429 y avisa cuántos minutos esperar. Un inicio de sesión correcto limpia el contador del correo. La recuperación de contraseña permite 20 peticiones por IP en 15 minutos. El contador vive en memoria: se reinicia al reiniciar el backend y no se comparte entre varias instancias.
- **Dónde:** `backend/package.json (sin @nestjs/throttler)`; `auth/auth.controller.ts:29`; `usuarios/recuperar-password.service.ts:33,46-60` (líneas del código auditado, antes de corregir)
- **Problema:** No hay límite por IP ni por cuenta. La recuperación espera 60 s por usuario, pero en memoria: se pierde al reiniciar y no se comparte entre instancias.
- **Riesgo:** Prueba masiva de contraseñas y consumo de CPU con bcrypt.
- **Consecuencias:** Cuentas comprometidas o servicio lento. La bitácora registra los intentos fallidos, pero nada los detiene. **Pendiente de verificar:** si Nginx limita peticiones.
- **Solución recomendada:** `@nestjs/throttler` en rutas públicas, por IP y correo, con bloqueo temporal progresivo.
- **Cómo comprobarlo:** Enviar 20 inicios fallidos en un minuto en pruebas.

### SEG-11 · P1 · Carga de imágenes y PDF del inicio sin validar contenido

**Estado:** Confirmado en código. **Categoría:** SECURITY. **Plan:** Fase 2. **Situación:** Corregido en fase 2.

- **Avance:** El inicio revisa la extensión y la firma real del archivo (JPG, PNG o PDF), con tope de 6 MB. El nombre lo genera el servidor y no reemplaza archivos existentes. Si falla el registro en la base, el archivo se borra.
- **Dónde:** `home/home.controller.ts:9-87` (líneas del código auditado, antes de corregir)
- **Problema:** El archivo se guarda en la carpeta pública antes de revisar la extensión. El `fileFilter` siempre acepta, no se revisan los primeros bytes y el nombre se arma con variables globales compartidas entre peticiones.
- **Riesgo:** Cualquier sesión deja archivos arbitrarios en una carpeta pública; los rechazados no se borran. Dos cargas simultáneas pueden cruzar sus nombres.
- **Consecuencias:** Contenido ajeno alojado en el dominio de SAC, disco ocupado e imágenes equivocadas. Helmet manda `nosniff`, lo que reduce la ejecución de contenido disfrazado.
- **Solución recomendada:** Validar permiso, tipo y firma del archivo antes de escribir, generar el nombre por petición y borrar lo rechazado. El módulo de constancias ya guarda fuera de la carpeta pública y sirve de modelo.
- **Cómo comprobarlo:** Subir un `.txt` renombrado y revisar la respuesta y la carpeta `uploads`.

### SEG-12 · P1 · Dependencias con vulnerabilidades publicadas

**Estado:** Confirmado en código. **Categoría:** SECURITY. **Plan:** Fase 2. **Situación:** Parcial.

- **Avance:** Se aplicaron solo las actualizaciones compatibles (npm audit fix, sin cambios mayores). En producción, backend de 22 a 10 y frontend de 4 a 3. Las restantes requieren cambio mayor de exceljs, typeorm, i18next o next. Falta generar un PDF de cotización en el servidor, que usa su propio Chromium.
- **Dónde:** npm audit en backend: 50 (1 crítica, 11 altas, 38 moderadas); npm audit en frontend: 8 (1 crítica, 2 altas, 5 moderadas)
- **Problema:** La crítica es `cross-spawn`, transitiva. Entre las altas del backend están `multer`/`body-parser` (denegación de servicio), `follow-redirects`, la cadena de `puppeteer` y `exceljs` → `unzipper`. En el frontend, `follow-redirects` y `postcss`; `next` aparece como moderada.
- **Riesgo:** La mayoría es de desarrollo o no se alcanza con datos externos. Las relevantes son las de carga de archivos y cuerpo de peticiones, expuestas en el API.
- **Consecuencias:** Posible caída del servicio con peticiones preparadas. No se intentó explotar ninguna.
- **Solución recomendada:** Actualizar por grupos dentro del rango actual, primero `@nestjs/platform-express`, `axios` y `next`. Evaluar `exceljs` aparte: su arreglo implica un cambio mayor y aquí solo se generan archivos, no se abren.
- **Cómo comprobarlo:** `npm audit --omit=dev` antes y después.

### SEG-23 · P1 · Credenciales de producción comentadas en un .env de desarrollo

**Estado:** Confirmado en código. **Categoría:** SECURITY. **Plan:** Fase 1. **Situación:** Parcial.

- **Avance:** Se crearon los `.env.example`. Falta que retires los valores comentados del `.env` local.
- **Dónde:** backend/.env local (no versionado)
- **Problema:** El archivo local contiene credenciales de producción comentadas. No se leyó ni se reproduce ningún valor en estos documentos.
- **Riesgo:** Un equipo perdido o comprometido expone producción. Descomentarlas por error conectaría el backend local a la BD real, con la sincronización de esquema activa.
- **Consecuencias:** Acceso a producción o cambio accidental de su esquema.
- **Solución recomendada:** Quitar esos valores del equipo, guardarlos en un gestor de contraseñas y crear un `.env.example` sin valores.
- **Cómo comprobarlo:** Revisión manual del archivo.

### SEG-13 · P2 · Operaciones que modifican datos expuestas con GET

**Estado:** Confirmado en código. **Categoría:** SECURITY. **Plan:** Fase 4. **Situación:** Parcial.

- **Avance:** Las 9 acciones que modificaban datos con GET tienen su equivalente PATCH o POST y la web ya usa los nuevos. Los GET se conservan por compatibilidad: se retiran cuando el registro del servidor confirme que nadie los llama. Cerrar sesión ya tenía POST.
- **Dónde:** [seguros/seguros.controller.ts:111,117,132](../../backend/src/seguros/seguros.controller.ts#L111); [facturas/facturas.controller.ts:85,101,195](../../backend/src/facturas/facturas.controller.ts#L85); [clientes/clientes.controller.ts:60](../../backend/src/clientes/clientes.controller.ts#L60); [cotizaciones/cotizaciones.controller.ts:68](../../backend/src/cotizaciones/cotizaciones.controller.ts#L68); [beneficiarios/beneficiarios.controller.ts:76](../../backend/src/beneficiarios/beneficiarios.controller.ts#L76); [auth/auth.controller.ts:60](../../backend/src/auth/auth.controller.ts#L60)
- **Problema:** Fijar, bloquear, activar monitoreo, enviar a Safelink, solicitar factura, marcar PUE y enviar cotización usan GET.
- **Riesgo:** Repetición accidental por recarga, precarga o reintento. El CSRF está mitigado con la cookie `SameSite=Strict`.
- **Consecuencias:** Solicitudes duplicadas. Los clientes móviles suelen reintentar GET de forma automática.
- **Solución recomendada:** Crear rutas POST/PATCH equivalentes, migrar el frontend y retirar después las GET.
- **Cómo comprobarlo:** Revisar el inventario: ningún GET debe escribir.

### SEG-14 · P2 · Cambiar la contraseña o cerrar sesión no invalida los tokens emitidos

**Estado:** Confirmado en código. **Categoría:** SECURITY. **Plan:** Fase 2. **Situación:** Parcial.

- **Avance:** Cada token lleva una huella de la contraseña: al cambiarla, todas las sesiones anteriores responden 401 y la sesión que hizo el cambio recibe una cookie nueva. Los tokens emitidos antes de publicar se aceptan hasta que venzan (24 h). Cerrar sesión borra la cookie, pero una copia del token sigue vigente hasta que vence: invalidarla requiere guardar estado en el servidor (cambio de esquema o lista en memoria).
- **Dónde:** [auth/jwt.strategy.ts:25-42](../../backend/src/auth/jwt.strategy.ts#L25); [auth/auth.controller.ts:51-56](../../backend/src/auth/auth.controller.ts#L51); [usuarios/usuarios.service.ts:109-135](../../backend/src/usuarios/usuarios.service.ts#L109)
- **Problema:** El token dura 24 h y no lleva versión ni identificador de sesión. `validate` sí revisa usuario activo y perfil, pero no si hubo cambio de contraseña o cierre de sesión.
- **Riesgo:** Un token robado sirve hasta 24 h aunque el usuario cambie su contraseña.
- **Consecuencias:** No hay forma de cerrar una sesión concreta sin desactivar al usuario.
- **Solución recomendada:** Agregar `versionToken` al usuario y al token, e incrementarlo al cambiar contraseña. Para móvil, sesiones por dispositivo (MOV-01).
- **Cómo comprobarlo:** Guardar la cookie, cambiar la contraseña y repetir `GET /api/auth/me`.

### SEG-15 · P2 · La IP de la bitácora se puede falsificar

**Estado:** Confirmado en código. **Categoría:** SECURITY. **Plan:** Fase 2. **Situación:** Corregido en fase 2.

- **Avance:** La IP se toma de req.ip, que solo usa x-forwarded-for cuando la petición llega de un proxy de confianza. Por omisión se confía en loopback y redes privadas; se ajusta con TRUST_PROXY.
- **Dónde:** `bitacora/registro-bitacora.ts:60-61` (líneas del código auditado, antes de corregir)
- **Problema:** Se usa el encabezado `x-forwarded-for` tal como llega.
- **Riesgo:** Si el backend es accesible sin Nginx, o Nginx agrega en vez de reemplazar el encabezado, el cliente elige qué IP queda registrada.
- **Consecuencias:** Evidencia de auditoría poco confiable.
- **Solución recomendada:** Configurar `trust proxy` con el proxy real y usar `req.ip`. Cerrar el puerto del backend a internet.
- **Cómo comprobarlo:** Enviar el encabezado falso y revisar la bitácora.

### SEG-16 · P2 · Datos del usuario insertados sin escapar en el correo a personal SAC

**Estado:** Confirmado en código. **Categoría:** SECURITY. **Plan:** Fase 2. **Situación:** Corregido en fase 2.

- **Avance:** Cliente, cliente base, guía y beneficiario se escapan antes de insertarse en el correo a personal SAC.
- **Dónde:** `seguros/utils/send-solicitud-mail.service.ts:79-123` (líneas del código auditado, antes de corregir)
- **Problema:** Cliente, guía y beneficiario se insertan directo en el HTML. Los demás correos y las plantillas PDF sí escapan.
- **Riesgo:** Un usuario del cliente puede insertar enlaces o contenido engañoso en un correo con imagen de SAC.
- **Consecuencias:** Phishing dirigido al personal interno.
- **Solución recomendada:** Usar la misma función de escape de los otros correos.
- **Cómo comprobarlo:** Crear en pruebas una solicitud con `<b>x</b>` en la guía.

### SEG-17 · P2 · Contraseña inicial enviada por correo en texto plano

**Estado:** Confirmado en código. **Categoría:** SECURITY. **Plan:** Fase 2. **Situación:** Corregido en fase 2.

- **Avance:** El alta ya no lleva contraseña: el usuario recibe un enlace que vence en 72 horas para definirla (decisión del 11/12/2026). Mientras tanto, passwordU guarda una marca con la que no se puede iniciar sesión, sin columnas nuevas. La lista de usuarios muestra "Sin contraseña" y permite reenviar el correo solo a esos usuarios, si están activos; cada reenvío invalida el enlace anterior. Si el correo falla, el alta se conserva y se avisa para reenviarlo. Se eliminó el correo que mandaba la contraseña.
- **Dónde:** `usuarios/usuarios.service.ts:43-47`; `usuarios/utils/mail.service.ts:363,471` (líneas del código auditado, antes de corregir)
- **Problema:** Al crear un usuario, el correo incluye la contraseña, y el sistema no obliga a cambiarla.
- **Riesgo:** La contraseña permanece en buzones y en el proveedor de correo.
- **Consecuencias:** Acceso de terceros a la cuenta.
- **Solución recomendada:** Enviar un enlace para definir contraseña, reutilizando el flujo de recuperación que ya existe.
- **Cómo comprobarlo:** Crear un usuario y revisar el correo.

### SEG-18 · P2 · El secreto de sesión también vive en el frontend

**Estado:** Confirmado en código. **Categoría:** SECURITY. **Plan:** Fase 2. **Situación:** Corregido en fase 2.

- **Avance:** El middleware del frontend ya no usa SECRET_JWT: solo revisa que la cookie exista y no haya vencido. La firma la verifica el backend en cada petición y SessionProvider consulta /auth/me al cargar. Falta quitar SECRET_JWT del .env del frontend en el servidor.
- **Dónde:** `frontend/src/middleware.ts:22` (líneas del código auditado, antes de corregir)
- **Problema:** El middleware valida la firma con el mismo secreto simétrico que usa el backend para emitir tokens. No llega al navegador, pero el servidor del frontend puede crear tokens.
- **Riesgo:** Hay dos lugares desde los que puede filtrarse; SEG-03 ocurrió justo por esto.
- **Consecuencias:** Comprometer el frontend equivale a comprometer las sesiones.
- **Solución recomendada:** Firmar con RS256/EdDSA y dejar en el frontend solo la llave pública, o limitar el middleware a revisar que exista la cookie y delegar en `/auth/me`.
- **Cómo comprobarlo:** Revisar que el `.env` del frontend no contenga el secreto.

### SEG-20 · P2 · Mensajes de error de terceros devueltos al usuario

**Estado:** Confirmado en código. **Categoría:** SECURITY. **Plan:** Fase 4. **Situación:** Corregido en fase 4.

- **Avance:** Un error interno responde un mensaje genérico con número de seguimiento y el detalle queda solo en el registro. Los rechazos de captura de Safelink o SICOFI se muestran limpios (sin etiquetas, máximo 300 caracteres); un rechazo de credenciales responde 502, sin tiempo de respuesta 504.
- **Dónde:** `utils/throw-error.service.ts` (líneas del código auditado, antes de corregir)
- **Problema:** El mensaje de Safelink, SICOFI o de la excepción interna se concatena en la respuesta.
- **Riesgo:** Puede mostrar detalles internos del proveedor o del sistema.
- **Consecuencias:** Información útil para un atacante y mensajes poco claros para el usuario.
- **Solución recomendada:** Mensaje genérico con código y número de seguimiento; el detalle queda solo en el registro. Los errores de captura que el usuario deba corregir se permiten de forma explícita.
- **Cómo comprobarlo:** Simular un error del proveedor.

### SEG-21 · P3 · Consultas SQL con valores interpolados

**Estado:** Confirmado en código. **Categoría:** SECURITY. **Plan:** Fase 5. **Situación:** Pendiente.

- **Dónde:** [seguros/seguros.service.ts:888,899,1921](../../backend/src/seguros/seguros.service.ts#L888); [clientes/clientes.service.ts:100,104](../../backend/src/clientes/clientes.service.ts#L100); [beneficiarios/beneficiarios.service.ts:182,219](../../backend/src/beneficiarios/beneficiarios.service.ts#L182); [domicilio-cliente/domicilio-cliente.service.ts:38,81](../../backend/src/domicilio-cliente/domicilio-cliente.service.ts#L38); [home/home.controller.ts:75,82](../../backend/src/home/home.controller.ts#L75)
- **Problema:** Se interpolan ids en el texto SQL. En casi todos los casos `ParseIntPipe` ya los convirtió a número, así que **no se confirmó inyección**. Los DELETE de `home` no tienen ese pipe.
- **Riesgo:** Un cambio futuro que quite el pipe abriría una inyección.
- **Consecuencias:** Hoy es deuda técnica.
- **Solución recomendada:** Parámetros `?`, como ya hacen facturas, reportes y dashboard.
- **Cómo comprobarlo:** Buscar `${` dentro de las llamadas a `.query(`.

### SEG-22 · P3 · Detalles menores de autenticación

**Estado:** Confirmado en código. **Categoría:** SECURITY. **Plan:** Fase 5. **Situación:** Pendiente.

- **Dónde:** [auth/auth.service.ts](../../backend/src/auth/auth.service.ts) (login); [auth/auth.module.ts](../../backend/src/auth/auth.module.ts) (JwtModule); Regla de contraseña de 8 a 15 caracteres en backend y en frontend/src/lib/password.ts
- **Problema:** El inicio de sesión responde antes cuando el correo no existe; el token no lleva `issuer` ni `audience`; la contraseña se limita a 15 caracteres.
- **Riesgo:** Enumeración de correos midiendo tiempos y contraseñas menos largas de lo recomendable.
- **Consecuencias:** Impacto bajo por separado.
- **Solución recomendada:** Comparar contra un hash fijo cuando no exista el usuario, agregar `issuer`/`audience` y subir el máximo a 64 caracteres.
- **Cómo comprobarlo:** Medir tiempos de respuesta y decodificar un token.

## Riesgos potenciales y pendientes de verificación

### SEG-19 · P2 · Encabezados de seguridad del frontend no configurados en el repositorio

**Estado:** Pendiente de verificación. **Categoría:** SECURITY. **Plan:** Fase 3. **Situación:** Corregido en fase 3.

- **Avance:** El frontend envía X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy y una CSP en modo solo reporte, y ya no anuncia Next.js. HSTS va en Nginx (ejemplo en docs/servidor).
- **Dónde:** `frontend/next.config.mjs`; `main.ts:13` (líneas del código auditado, antes de corregir)
- **Problema:** Helmet protege solo las respuestas del API. Next.js no define CSP, HSTS, `frame-ancestors` ni `Referrer-Policy`.
- **Riesgo:** Sin ellos, la aplicación podría mostrarse dentro de otra página (clickjacking).
- **Consecuencias:** Puede que Nginx ya los agregue; su configuración no está en el repositorio.
- **Solución recomendada:** Definir encabezados en Nginx o en `next.config.mjs`. Empezar la CSP en modo solo reporte.
- **Cómo comprobarlo:** Revisar los encabezados de la página pública en producción.

También dependen de información que no está en el repositorio:

| Pendiente | Cómo resolverlo |
|---|---|
| Si producción usa el secreto que está en el historial (SEG-03) | Comparar por hash en el servidor |
| Si el repositorio de GitHub es privado | Revisar la configuración del repositorio |
| Si Nginx limita peticiones, reemplaza `x-forwarded-for` y agrega encabezados (SEG-10, SEG-15, SEG-19) | Revisar su configuración |
| Si el puerto del backend y el de la base de datos están cerrados a internet | Revisar el firewall |
| Si `NODE_ENV=production` está definido, porque de eso depende la cookie `Secure` | Revisar la cookie en el navegador |

## Qué puede hacer cada perfil contra el API

La primera columna es lo que ofrece la pantalla; la segunda, lo que el servidor permite hoy.

| Acción | Pantalla, perfil 3 | API, perfil 3 | Hallazgo |
|---|---|---|---|
| Ver sus seguros, facturas y clientes | Sí | Sí | — |
| Ver los de otros clientes | No | **Sí** | SEG-04 |
| Descargar certificados, facturas o cotizaciones ajenas | No | No: lo impide `AccesoClienteGuard` | — |
| Descargar la constancia fiscal de otro cliente | No | No: lo valida el servicio de beneficiarios | — |
| Certificar sus propias solicitudes sin revisión de SAC | No | **Sí** | VAL-07 |
| Editar o bloquear a otro cliente | No | **Sí** | SEG-05 |
| Cambiar el precio de un seguro de su cliente | No | **Sí** | SEG-06 |
| Timbrar, cancelar o marcar como pagada una factura | No | **Sí** | SEG-07 |
| Crear un administrador | No | **Sí** | SEG-01 |
| Ver reportes, bitácora y perfiles | No | No: lo impide `PermisoGuard` | — |
| Activar monitoreo satelital o crear factura libre | No | No: validado en el controlador | — |

## Relación con OWASP Top 10 (2021)

| Categoría | Estado | Hallazgos |
|---|---|---|
| A01 Control de acceso | **No cumple** | SEG-01, SEG-02, SEG-04, SEG-05, SEG-07, SEG-08 |
| A02 Fallas criptográficas | Parcial | SEG-03, SEG-09, SEG-17, SEG-23 |
| A03 Inyección | Parcial | Sin inyección SQL confirmada (SEG-21); HTML sin escapar en un correo (SEG-16) |
| A04 Diseño inseguro | **No cumple** | SEG-06, SEG-13, VAL-01 |
| A05 Configuración | Parcial | SEG-11, SEG-19, BD-08 |
| A06 Componentes vulnerables | No cumple | SEG-12 |
| A07 Autenticación | Parcial | SEG-10, SEG-14, SEG-22 |
| A08 Integridad | Parcial | SEG-18, INF-03 |
| A09 Registro y monitoreo | Parcial | Buena bitácora; sin alertas (INF-04) e IP falsificable (SEG-15) |
| A10 Peticiones desde el servidor | Sin hallazgos | Las URL externas salen de la configuración, no del usuario |

## Relación con OWASP ASVS

Evaluación general por área, no una certificación control por control.

| Área | Estado | Comentario |
|---|---|---|
| Autenticación | Parcial | Buen almacenamiento de contraseñas; falta límite de intentos |
| Sesiones | Parcial | Cookie bien configurada; no se puede revocar un token |
| Control de acceso | No cumple | Falta la regla "denegar por defecto" |
| Validación y salida | Parcial | Lista blanca global con DTO incompletos |
| Protección de datos | No cumple | Contraseñas de Safelink legibles |
| Registro | Parcial | Oculta datos sensibles; sin alertas |
| Archivos | Parcial | Constancias bien protegidas; imágenes del inicio, no |
| API | No cumple | Escrituras con GET y sin esquema publicado |

## Autenticación y sesión

| Aspecto | Estado actual |
|---|---|
| Contraseñas | bcrypt con 10 rondas; 8 a 15 caracteres, mayúscula, número y especial |
| Token | JWT HS256 de 24 h, sin renovación ni revocación |
| Transporte | Cookie `httpOnly`, `SameSite=Strict`, `Secure` en producción |
| Comprobación por petición | Usuario activo y perfil leídos de la base de datos |
| Recuperación | Enlace firmado con el hash de la contraseña: un uso, 30 minutos, mismo mensaje exista o no el correo |
| CSRF | Mitigado por `SameSite=Strict` y CORS de un solo origen |
| XSS | Sin `dangerouslySetInnerHTML` en el frontend; React escapa por defecto |

## Regla de autorización propuesta

Un solo guard con tres respuestas posibles, aplicado a todos los controladores:

1. **Interno:** solo perfiles distintos de 3. Para empresa, inicio, catálogos, comisiones, dashboard general, timbrado, cancelación y pagos.
2. **Propio:** el perfil 3 entra, y el servidor filtra por su cliente base. Para seguros, facturas, clientes, beneficiarios y domicilios.
3. **Cualquier sesión:** catálogos de solo lectura.

Un endpoint sin clasificar debe rechazarse, y una prueba debe revisar que todos lo estén. Esto respeta la decisión de que los permisos por módulo solo controlan el menú del personal interno.

## Dependencias vulnerables

`npm audit` reportó 50 avisos en backend (1 crítica, 11 altas, 38 moderadas) y 8 en frontend (1 crítica, 2 altas, 5 moderadas). No todos implican un riesgo real aquí:

| Paquete | Gravedad | ¿Se alcanza en SAC? |
|---|---|---|
| `multer`, `body-parser` (por `@nestjs/platform-express`) | Alta | **Sí**: cuerpos de petición y archivos |
| `follow-redirects` (por `axios`) | Alta | Limitado: solo se llaman URL de configuración |
| `next` | Moderada | Posible: es el servidor público |
| `postcss` | Alta | No en ejecución: solo al compilar |
| `puppeteer`, `ws`, `chromium-bidi` | Alta | Limitado: solo abre plantillas propias |
| `exceljs` → `unzipper` | Alta | No: solo se generan archivos, no se abren |
| `cross-spawn` | Crítica | No se encontró uso con datos del usuario |
| `jest`, `ts-jest`, `typescript-eslint`, `@nestjs/cli` | Moderada | No: desarrollo |

## Qué está bien implementado

- `AccesoClienteGuard` protege detalles, descargas y cancelaciones por cliente; rechaza identificadores no numéricos y listas mezcladas.
- `PermisoGuard` cubre usuarios, perfiles, bitácora y los cinco reportes.
- `ValidationPipe` elimina campos no declarados.
- `auth/me`, cambio de contraseña y confirmación de términos usan siempre el usuario del token.
- Las plantillas de PDF y la mayoría de los correos escapan el contenido.
- Los 401 de proveedores se convierten en 502, para no cerrar la sesión del usuario.
