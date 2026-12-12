# 09. Inventario del API

El backend expone **198 endpoints** en 44 módulos, todos con el prefijo `/api`. Este inventario se generó leyendo los controladores, servicios y DTO del repositorio, y se completó a mano con las respuestas y reglas. No se ejecutó el API: los códigos y respuestas son los que define el código.

Los contratos en detalle de los módulos que interesan a la app están en [13_CONTRATOS_API_MOVIL.md](13_CONTRATOS_API_MOVIL.md). Los hallazgos citados (`SEG-`, `BD-`…) están en [14_BACKLOG_CORRECCIONES.md](14_BACKLOG_CORRECCIONES.md).

## Reglas comunes a todos los endpoints

| Tema | Comportamiento actual |
|---|---|
| Autenticación | Cookie `tokenCookieUser`. El encabezado `Authorization: Bearer` no basta por sí solo (MOV-01). |
| Encabezados | `Content-Type: application/json`, o `multipart/form-data` al subir archivos. No se exige ningún otro. |
| Validación | Los campos no declarados en el DTO se rechazan con 400. Los textos numéricos solo se convierten donde el DTO lo indica. |
| Identificador inválido | 406 en casi todos los módulos (`ParseIntPipe` con `NOT_ACCEPTABLE`). |
| Paginación | **Ningún endpoint pagina.** Solo la bitácora limita a 10,000 filas y algunos indicadores a 10. |
| Versión | No hay. |

**Códigos que cualquier endpoint puede devolver**

| Código | Cuándo |
|---|---|
| 400 | El cuerpo o la consulta no cumple el DTO. `message` es un arreglo de textos. |
| 401 | Sin cookie, token vencido o usuario desactivado. |
| 403 | Sin permiso del módulo, o documento de otro cliente (perfil 3). |
| 404 | La ruta o el registro no existe. |
| 406 | El id de la ruta no es un entero. |
| 500 | Error no controlado. |
| 502 | Falla de Safelink o SICOFI. |
| 503 | La escritura en la base de datos no regresó resultado. |

Forma de los errores, la predeterminada de NestJS:

```json
{ "statusCode": 404, "message": "El seguro no existe" }
```

```json
{ "statusCode": 400, "message": ["correoU must be an email"], "error": "Bad Request" }
```

## Endpoints públicos

- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/logout`
- `GET /api/health`
- `POST /api/usuarios/forgotPassword`
- `POST /api/usuarios/reset-password/validar`
- `POST /api/usuarios/reset-password`

También son públicos los archivos bajo `/uploads`, `/api/uploads` y `/public`.

## Endpoints que la web no usa

- `GET /api/auth/logout`
- `GET /api/beneficiarios/deducible-safelink/:id`
- `GET /api/clientes/listado`
- `GET /api/clientes/bloqueo/:id`
- `GET /api/cotizaciones/listado`
- `GET /api/cotizaciones/send-mail/:id`
- `GET /api/estados`
- `GET /api/facturas/solicitar-factura`
- `GET /api/facturas/procesar-facturas-pue`
- `GET /api/facturas/listado`
- `GET /api/facturas/download-pdf/:id`
- `GET /api/facturas/download-xml/:id`
- `GET /api/facturas/fijar/:id`
- `GET /api/health`
- `GET /api/seguros/listado`
- `GET /api/seguros/fijar/:id`
- `GET /api/seguros/monitoreo-satelital/:id`
- `GET /api/seguros/send-safelink/:id`
- `GET /api/ubicaciones-bienes`

`auth/register` y `proceso/:id` ya se retiraron (SEG-01, SEG-08). Los de esta lista requieren confirmar antes que ningún otro sistema los consume.

## Inconsistencias que afectan a cualquier cliente

| Inconsistencia | Ejemplo | Hallazgo |
|---|---|---|
| El mismo `:id` cambia de significado dentro de un módulo | `GET /clientes/:id` recibe un usuario; `GET /clientes/detalles/:id`, un cliente | ERR-01 |
| Se pide un id que se ignora | `GET /seguros/:id`, `/facturas/:id` y `/cotizaciones/:id` usan el usuario del token | ERR-01 |
| Escrituras con GET | `GET /clientes/bloqueo/:id`, `GET /facturas/solicitar-factura` | SEG-13 |
| Respuestas de escritura distintas | Fila de bitácora, `"ok"`, booleano, entidad u objeto | ERR-01 |
| Un detalle inexistente puede responder 200 vacío | `GET /clientes/detalles/:id`, `GET /seguros/detalles/:id` | ERR-01 |
| Importes como texto o número según el endpoint | `dashboard/cliente-mayor` frente a `dashboard/mercancia-menor` | MOV-03 |
| Nombres de ruta mezclados | `forgotPassword`, `reset-password`, `send-safelink` | ERR-01 |

## Endpoints por módulo

La columna "Web" indica si el frontend actual llama al endpoint. "Documento de su cliente" significa que `AccesoClienteGuard` comprueba la propiedad cuando el usuario es perfil 3; a los demás perfiles no los limita.

### Asegurados

Controlador: [asegurados/asegurados.controller.ts](../../backend/src/asegurados/asegurados.controller.ts). Servicio: [asegurados/asegurados.service.ts](../../backend/src/asegurados/asegurados.service.ts).

`DELETE` borra la fila, salvo el predeterminado (409).

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `POST /api/asegurados` | [14](../../backend/src/asegurados/asegurados.controller.ts#L14) | Sesión de personal (perfil 3 rechazado) | cuerpo `CreateAseguradosDto` | 201 · Fila de `bitacora` del movimiento | Sí |
| `GET /api/asegurados` | [20](../../backend/src/asegurados/asegurados.controller.ts#L20) | Sesión | — | 200 · Arreglo de filas de `asegurados` | Sí |
| `PATCH /api/asegurados/:id` | [26](../../backend/src/asegurados/asegurados.controller.ts#L26) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero); cuerpo `UpdateAseguradosDto` | 200 · Fila de `bitacora` del movimiento | Sí |
| `DELETE /api/asegurados/:id` | [33](../../backend/src/asegurados/asegurados.controller.ts#L33) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero) | 200 · Fila de `bitacora` del movimiento | Sí |

**Errores propios del servicio**

| Endpoint | Códigos y mensajes |
|---|---|
| `POST /` | **503** Error al registrar el asegurado |
| `PATCH /:id` | **404** El asegurado no existe; **503** Error al actualizar el asegurado |
| `DELETE /:id` | **404** El asegurado no existe; **409** Para eliminar este asegurado, primero haga otro predeterminado; **503** Error al eliminar el asegurado |

**Tablas que usa el módulo:** `asegurados`.

<details><summary>CreateAseguradosDto: 2 campos</summary>

Usado por `POST /api/asegurados`. Definido en [asegurados/dto/create-asegurados.dto.ts:3](../../backend/src/asegurados/dto/create-asegurados.dto.ts#L3).

| Campo | Tipo | Validaciones |
|---|---|---|
| `nomAsegurado` | string | obligatorio, texto, mín. 1, máx. 50 |
| `isDefaultA` | boolean | obligatorio, booleano |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "nomAsegurado": "TEXTO",
  "isDefaultA": false
}
```

</details>

<details><summary>UpdateAseguradosDto: 2 campos</summary>

Usado por `PATCH /api/asegurados/:id`. Definido en [asegurados/dto/update-asegurados.dto.ts:3](../../backend/src/asegurados/dto/update-asegurados.dto.ts#L3).

| Campo | Tipo | Validaciones |
|---|---|---|
| `nomAsegurado` | string | obligatorio, texto, mín. 1, máx. 50 |
| `isDefaultA` | boolean | obligatorio, booleano |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "nomAsegurado": "TEXTO",
  "isDefaultA": false
}
```

</details>

### Autenticación

Controlador: [auth/auth.controller.ts](../../backend/src/auth/auth.controller.ts). Servicio: [auth/auth.service.ts](../../backend/src/auth/auth.service.ts).

`login` y `logout` son públicos. La cookie es `httpOnly`, `SameSite=Strict` y `Secure` solo con `NODE_ENV=production`. Ver SEG-10, SEG-14 y MOV-01.

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `POST /api/auth/login` | [13](../../backend/src/auth/auth.controller.ts#L13) | **Público** | cuerpo `LoginAuthDto` | 200 · Usuario de la sesión (ver 13). El token va solo en la cookie `tokenCookieUser` | Sí |
| `GET /api/auth/me` | [44](../../backend/src/auth/auth.controller.ts#L44) | Sesión | — | 200 · Usuario de la sesión (ver 13) | Sí |
| `POST /api/auth/logout` | [51](../../backend/src/auth/auth.controller.ts#L51) | **Público** | — | 200 · `{ "message": "sesion_cerrada" }` y borra la cookie | Sí |
| `GET /api/auth/logout` | [60](../../backend/src/auth/auth.controller.ts#L60) | **Público** | — | 200 · `{ "message": "sesion_cerrada" }` y borra la cookie | **No** |

**Errores propios del servicio**

| Endpoint | Códigos y mensajes |
|---|---|
| `POST /login` | **401** Correo o contraseña incorrectos |
| `GET /me` | **401** Usuario no encontrado |

**Tablas que usa el módulo:** `perfiles`, `usuarios`.

<details><summary>LoginAuthDto: 2 campos</summary>

Usado por `POST /api/auth/login`. Definido en [auth/dto/login-auth.dto.ts:5](../../backend/src/auth/dto/login-auth.dto.ts#L5).

| Campo | Tipo | Validaciones |
|---|---|---|
| `correoU` | string | obligatorio, mín. 1, máx. 50, CorreoNormalizado |
| `passwordU` | string | obligatorio, texto, mín. 8, máx. 15 |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "correoU": "contacto@ejemplo.com",
  "passwordU": "<contraseña>"
}
```

</details>

### Beneficiarios

Controlador: [beneficiarios/beneficiarios.controller.ts](../../backend/src/beneficiarios/beneficiarios.controller.ts). Servicio: [beneficiarios/beneficiarios.service.ts](../../backend/src/beneficiarios/beneficiarios.service.ts).

`:id` significa usuario en `GET /:id` y beneficiario en las demás rutas. El alta y la edición también escriben en Safelink. La constancia se envía como `multipart/form-data`.

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `POST /api/beneficiarios` | [28](../../backend/src/beneficiarios/beneficiarios.controller.ts#L28) | Sesión (perfil 3: se asigna a su cliente base) | cuerpo `CreateBeneficiariosDto` | 201 · Fila de `bitacora` del movimiento | Sí |
| `POST /api/beneficiarios/constancia/leer` | [36](../../backend/src/beneficiarios/beneficiarios.controller.ts#L36) | Sesión | archivo multipart | 200 · Datos leídos del PDF: nombre, RFC y domicilio. No guarda nada | Sí |
| `POST /api/beneficiarios/:id/constancia` | [42](../../backend/src/beneficiarios/beneficiarios.controller.ts#L42) | Sesión + beneficiario de su cliente (perfil 3), validado en el servicio | ruta `id` (entero); archivo multipart | 201 · `{ "constanciaFiscalB": "archivo.pdf" }` | Sí |
| `GET /api/beneficiarios/:id/constancia` | [49](../../backend/src/beneficiarios/beneficiarios.controller.ts#L49) | Sesión + beneficiario de su cliente (perfil 3), validado en el servicio | ruta `id` (entero) | 200 · Archivo PDF | Sí |
| `GET /api/beneficiarios` | [64](../../backend/src/beneficiarios/beneficiarios.controller.ts#L64) | Sesión de personal (perfil 3 rechazado) | — | 200 · Arreglo de filas de `beneficiarios` | Sí |
| `GET /api/beneficiarios/:id` | [71](../../backend/src/beneficiarios/beneficiarios.controller.ts#L71) | Sesión (perfil 3: usa el usuario del token; ignora el id) | ruta `id` (entero) | 200 · Arreglo de filas de `beneficiarios` | Sí |
| `PATCH /api/beneficiarios/deducible-safelink/:id` | [78](../../backend/src/beneficiarios/beneficiarios.controller.ts#L78) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero) | 200 · Fila de `bitacora` del movimiento | Sí |
| `GET /api/beneficiarios/deducible-safelink/:id` | [84](../../backend/src/beneficiarios/beneficiarios.controller.ts#L84) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero) | 200 · `true` o `false`: nuevo valor | **No** |
| `PATCH /api/beneficiarios/:id` | [96](../../backend/src/beneficiarios/beneficiarios.controller.ts#L96) | Sesión + datos de su cliente (perfil 3) | ruta `id` (entero); cuerpo `UpdateBeneficiariosDto` | 200 · Fila de `bitacora` del movimiento | Sí |
| `DELETE /api/beneficiarios/:id` | [103](../../backend/src/beneficiarios/beneficiarios.controller.ts#L103) | Sesión + datos de su cliente (perfil 3) | ruta `id` (entero) | 200 · Fila de `bitacora` del movimiento | Sí |

**Errores propios del servicio**

| Endpoint | Códigos y mensajes |
|---|---|
| `POST /` | **404** Usuario no encontrado · Pais no encontrado · El usuario no tiene una contraseña definida para Safelink · El usuario no existe; **409** El RFC ya existe; **502** Error (Registrar datos del beneficiario): … · Error (la obtención del token de SafeLink): …; **503** Error al registrar el beneficiario · Error al registrar el cliente base |
| `POST /:id/constancia` | **403** No tienes acceso a este beneficiario; **404** Usuario no encontrado · El beneficiario no existe |
| `GET /:id/constancia` | **403** No tienes acceso a este beneficiario; **404** El beneficiario no tiene constancia de situación fiscal · No se encontró el archivo de la constancia, vuelve a subirla · Usuario no encontrado · El beneficiario no existe |
| `GET /:id` | **404** Usuario no encontrado |
| `PATCH /deducible-safelink/:id` | **404** Beneficiario no encontrado · Usuario no encontrado · El usuario no tiene una contraseña definida para Safelink; **502** Error (la obtención del token de SafeLink): … · Error (Registrar datos del beneficiario): … |
| `GET /deducible-safelink/:id` | **404** Beneficiario no encontrado · Usuario no encontrado · El usuario no tiene una contraseña definida para Safelink; **502** Error (la obtención del token de SafeLink): … · Error (Registrar datos del beneficiario): … |
| `PATCH /:id` | **404** Usuario no encontrado · El beneficiario no existe · El usuario no tiene una contraseña definida para Safelink; **502** Error (Actualizar datos del beneficiario): … · Error (la obtención del token de SafeLink): …; **503** Error al actualizar el beneficiario |
| `DELETE /:id` | **404** Usuario no encontrado · El beneficiario no existe · El usuario no tiene una contraseña definida para Safelink; **502** Error (Eliminar el beneficiario): … · Error (la obtención del token de SafeLink): …; **503** Error al eliminar |

**Tablas que usa el módulo:** `beneficiarios`, `cliente_base`, `clientes`, `estados`, `paises`, `usuarios`.

<details><summary>CreateBeneficiariosDto: 27 campos</summary>

Usado por `POST /api/beneficiarios`. Definido en [beneficiarios/dto/create-beneficiarios.dto.ts:5](../../backend/src/beneficiarios/dto/create-beneficiarios.dto.ts#L5).

| Campo | Tipo | Validaciones |
|---|---|---|
| `idClienteBaseB` | number | opcional |
| `nomBeneficiario` | string | obligatorio, texto, mín. 1, máx. 60 |
| `rfcB` | string | obligatorio, EsRfc, mín. 12, máx. 13 |
| `correoB` | string | obligatorio, mín. 1, máx. 50, CorreoNormalizado |
| `codigoPostalB` | string | obligatorio, texto, mín. 1, máx. 5 |
| `idPaisB` | number | obligatorio, número |
| `idEstadoB` | number | obligatorio, número |
| `municipioB` | string | obligatorio, texto, mín. 1, máx. 250 |
| `coloniaB` | string | obligatorio, texto, mín. 1, máx. 60 |
| `calleB` | string | obligatorio, texto, mín. 1, máx. 60 |
| `numExteriorB` | string | obligatorio, texto, mín. 1, máx. 50 |
| `numInteriorB` | string | opcional, texto, máx. 50 |
| `idUsuarioB` | number | obligatorio |
| `idBeneficiarioSafeLink` | number | opcional |
| `isCopyClienteBase` | boolean | opcional, obligatorio, booleano |
| `isCopyCliente` | boolean | opcional, obligatorio, booleano |
| `correoC` | string | CorreoNormalizado |
| `idRegimenFiscalC` | number | opcional |
| `idFormaPagoC` | number | opcional |
| `diasVencimientoC` | number | opcional |
| `cuotaAsignadaC` | number | opcional |
| `cuotaContenedorUnoC` | number | opcional |
| `cuotaContenedorDosC` | number | opcional |
| `costoContenedorSecoSafeC` | number | opcional |
| `costoContenedorRefrigeradoSafeC` | number | opcional |
| `costoContenedorIsotanqueSafeC` | number | opcional |
| `costoMinimoSafelinkC` | number | opcional |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "idClienteBaseB": 1,
  "nomBeneficiario": "TEXTO",
  "rfcB": "XAXX010101000",
  "correoB": "contacto@ejemplo.com",
  "codigoPostalB": "64000",
  "idPaisB": 1,
  "idEstadoB": 1,
  "municipioB": "TEXTO",
  "coloniaB": "TEXTO",
  "calleB": "TEXTO",
  "numExteriorB": "TEXTO",
  "numInteriorB": "TEXTO",
  "idUsuarioB": 1,
  "idBeneficiarioSafeLink": 1,
  "isCopyClienteBase": false,
  "isCopyCliente": false,
  "correoC": "contacto@ejemplo.com",
  "idRegimenFiscalC": 1,
  "idFormaPagoC": 1,
  "diasVencimientoC": 1,
  "cuotaAsignadaC": 100,
  "cuotaContenedorUnoC": 100,
  "cuotaContenedorDosC": 100,
  "costoContenedorSecoSafeC": 100,
  "costoContenedorRefrigeradoSafeC": 100,
  "costoContenedorIsotanqueSafeC": 100,
  "costoMinimoSafelinkC": 100
}
```

</details>

<details><summary>UpdateBeneficiariosDto: 10 campos</summary>

Usado por `PATCH /api/beneficiarios/:id`. Definido en [beneficiarios/dto/update-beneficiarios.dto.ts:5](../../backend/src/beneficiarios/dto/update-beneficiarios.dto.ts#L5).

| Campo | Tipo | Validaciones |
|---|---|---|
| `idClienteBaseB` | number | obligatorio |
| `correoB` | string | obligatorio, mín. 1, máx. 50, CorreoNormalizado |
| `codigoPostalB` | string | obligatorio, texto, mín. 1, máx. 5 |
| `idPaisB` | number | obligatorio, número |
| `idEstadoB` | number | obligatorio, número |
| `municipioB` | string | obligatorio, texto, mín. 1, máx. 250 |
| `coloniaB` | string | obligatorio, texto, mín. 1, máx. 60 |
| `calleB` | string | obligatorio, texto, mín. 1, máx. 60 |
| `numExteriorB` | string | obligatorio, texto, mín. 1, máx. 50 |
| `numInteriorB` | string | opcional, texto, máx. 50 |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "idClienteBaseB": 1,
  "correoB": "contacto@ejemplo.com",
  "codigoPostalB": "64000",
  "idPaisB": 1,
  "idEstadoB": 1,
  "municipioB": "TEXTO",
  "coloniaB": "TEXTO",
  "calleB": "TEXTO",
  "numExteriorB": "TEXTO",
  "numInteriorB": "TEXTO"
}
```

</details>

### Bitácora

Controlador: [bitacora/bitacora.controller.ts](../../backend/src/bitacora/bitacora.controller.ts). Servicio: [bitacora/bitacora.service.ts](../../backend/src/bitacora/bitacora.service.ts).

Sin fechas regresa los últimos 30 días.

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `GET /api/bitacora` | [14](../../backend/src/bitacora/bitacora.controller.ts#L14) | Sesión + permiso `/configuracion/bitacora` | consulta `RangoBitacoraDto` | 200 · Hasta 10,000 registros con usuario y concepto | Sí |

**Tablas que usa el módulo:** .

<details><summary>RangoBitacoraDto: 2 campos</summary>

Usado por `GET /api/bitacora`. Definido en [bitacora/dto/create-bitacora.dto.ts:29](../../backend/src/bitacora/dto/create-bitacora.dto.ts#L29).

| Campo | Tipo | Validaciones |
|---|---|---|
| `fechaDesde` | string | opcional, formato definido |
| `fechaHasta` | string | opcional, formato definido |

Ejemplo con la forma del DTO y valores ficticios:

```
/api/bitacora?fechaDesde=2026-12-11&fechaHasta=2026-12-11
```

</details>

### Buques

Controlador: [buques/buques.controller.ts](../../backend/src/buques/buques.controller.ts). Servicio: [buques/buques.service.ts](../../backend/src/buques/buques.service.ts).

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `GET /api/buques` | [12](../../backend/src/buques/buques.controller.ts#L12) | Sesión | — | 200 · Arreglo de filas de `buques` | Sí |

**Tablas que usa el módulo:** `buques`.

### Carreteras

Controlador: [carreteras/carreteras.controller.ts](../../backend/src/carreteras/carreteras.controller.ts). Servicio: [carreteras/carreteras.service.ts](../../backend/src/carreteras/carreteras.service.ts).

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `GET /api/carreteras` | [12](../../backend/src/carreteras/carreteras.controller.ts#L12) | Sesión | — | 200 · Arreglo de filas de `carreteras` | Sí |

**Tablas que usa el módulo:** `carreteras`.

### Clave producto sat

Controlador: [clave-producto-sat/clave-producto-sat.controller.ts](../../backend/src/clave-producto-sat/clave-producto-sat.controller.ts). Servicio: [clave-producto-sat/clave-producto-sat.service.ts](../../backend/src/clave-producto-sat/clave-producto-sat.service.ts).

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `GET /api/clave-producto-sat` | [12](../../backend/src/clave-producto-sat/clave-producto-sat.controller.ts#L12) | Sesión | — | 200 · Arreglo de filas de `clave_producto_sat` | Sí |

**Tablas que usa el módulo:** `clave_producto_sat`.

### Clientes base

Controlador: [cliente-base/cliente-base.controller.ts](../../backend/src/cliente-base/cliente-base.controller.ts). Servicio: [cliente-base/cliente-base.service.ts](../../backend/src/cliente-base/cliente-base.service.ts).

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `POST /api/cliente-base` | [14](../../backend/src/cliente-base/cliente-base.controller.ts#L14) | Sesión de personal (perfil 3 rechazado) | cuerpo `CreateClienteBaseDto` | 201 · Entidad `cliente_base` guardada | Sí |
| `GET /api/cliente-base` | [20](../../backend/src/cliente-base/cliente-base.controller.ts#L20) | Sesión | — | 200 · Arreglo de filas de `cliente_base` | Sí |
| `PATCH /api/cliente-base/:id` | [31](../../backend/src/cliente-base/cliente-base.controller.ts#L31) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero); cuerpo `UpdateClienteBaseDto` | 200 · Fila de `bitacora` del movimiento | Sí |
| `DELETE /api/cliente-base/:id` | [38](../../backend/src/cliente-base/cliente-base.controller.ts#L38) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero) | 200 · Fila de `bitacora` del movimiento | Sí |

**Errores propios del servicio**

| Endpoint | Códigos y mensajes |
|---|---|
| `POST /` | **503** Error al registrar el cliente base |
| `PATCH /:id` | **404** El cliente base no existe; **503** Error al actualizar el cliente base |
| `DELETE /:id` | **404** El cliente base no existe; **503** Error al eliminar el cliente base |

**Tablas que usa el módulo:** `cliente_base`.

<details><summary>CreateClienteBaseDto: 1 campos</summary>

Usado por `POST /api/cliente-base`. Definido en [cliente-base/dto/create-cliente-base.dto.ts:3](../../backend/src/cliente-base/dto/create-cliente-base.dto.ts#L3).

| Campo | Tipo | Validaciones |
|---|---|---|
| `nomClienteBase` | string | obligatorio, texto, mín. 1, máx. 60 |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "nomClienteBase": "TEXTO"
}
```

</details>

<details><summary>UpdateClienteBaseDto: 1 campos</summary>

Usado por `PATCH /api/cliente-base/:id`. Definido en [cliente-base/dto/update-cliente-base.dto.ts:3](../../backend/src/cliente-base/dto/update-cliente-base.dto.ts#L3).

| Campo | Tipo | Validaciones |
|---|---|---|
| `nomClienteBase` | string | obligatorio, texto, mín. 1, máx. 60 |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "nomClienteBase": "TEXTO"
}
```

</details>

### Clientes

Controlador: [clientes/clientes.controller.ts](../../backend/src/clientes/clientes.controller.ts). Servicio: [clientes/clientes.service.ts](../../backend/src/clientes/clientes.service.ts).

`:id` cambia de significado: usuario en `GET /:id`, cliente base en `GET /seguros/:id` y cliente en las demás. El alta también crea el domicilio predeterminado. Ver SEG-13.

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `POST /api/clientes` | [17](../../backend/src/clientes/clientes.controller.ts#L17) | Sesión (perfil 3: se asigna a su cliente base) | cuerpo `CreateClientesDto` | 201 · Fila de `bitacora` del movimiento | Sí |
| `GET /api/clientes` | [25](../../backend/src/clientes/clientes.controller.ts#L25) | Sesión de personal (perfil 3 rechazado) | — | 200 · Arreglo de filas de `clientes` | Sí |
| `GET /api/clientes/listado` | [31](../../backend/src/clientes/clientes.controller.ts#L31) | Sesión (**sin validar propiedad**) | consulta `ConsultaPaginadaDto` | 200 · Arreglo de filas de `cliente_base` | **No** |
| `GET /api/clientes/:id` | [36](../../backend/src/clientes/clientes.controller.ts#L36) | Sesión (perfil 3: usa el usuario del token; ignora el id) | ruta `id` (entero) | 200 · Arreglo de filas de `clientes` | Sí |
| `GET /api/clientes/seguros/:id` | [42](../../backend/src/clientes/clientes.controller.ts#L42) | Sesión + datos de su cliente (perfil 3) | ruta `id` (entero) | 200 · Arreglo de filas de `clientes` | Sí |
| `GET /api/clientes/detalles/:id` | [48](../../backend/src/clientes/clientes.controller.ts#L48) | Sesión + datos de su cliente (perfil 3) | ruta `id` (entero) | 200 · Un cliente con nombres de catálogo y `costoMinimoDistribuidorC`; cuerpo vacío si no existe | Sí |
| `PATCH /api/clientes/:id` | [54](../../backend/src/clientes/clientes.controller.ts#L54) | Sesión + datos de su cliente (perfil 3) | ruta `id` (entero); cuerpo `UpdateClientesDto` | 200 · Fila de `bitacora` del movimiento | Sí |
| `PATCH /api/clientes/bloqueo/:id` | [62](../../backend/src/clientes/clientes.controller.ts#L62) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero) | 200 · Fila de `bitacora` del movimiento | Sí |
| `GET /api/clientes/bloqueo/:id` | [68](../../backend/src/clientes/clientes.controller.ts#L68) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero) | 200 · Estatus nuevo del cliente | **No** |
| `DELETE /api/clientes/:id` | [74](../../backend/src/clientes/clientes.controller.ts#L74) | Sesión + datos de su cliente (perfil 3) | ruta `id` (entero) | 200 · Fila de `bitacora` del movimiento | Sí |

**Errores propios del servicio**

| Endpoint | Códigos y mensajes |
|---|---|
| `POST /` | **404** El usuario no existe; **409** El RFC ya existe |
| `GET /listado` | **404** El usuario no existe |
| `GET /:id` | **404** El usuario no existe |
| `PATCH /:id` | **404** El usuario no existe · El cliente no existe; **409** El RFC ya existe; **503** Error al actualizar el cliente |
| `PATCH /bloqueo/:id` | **404** El cliente no existe |
| `GET /bloqueo/:id` | **404** El cliente no existe |
| `DELETE /:id` | **404** El cliente no existe; **503** Error al eliminar el cliente |

**Tablas que usa el módulo:** `cliente_base`, `clientes`, `distribuidor_cliente`, `distribuidores`, `estados`, `forma_pago`, `paises`, `regimen_fiscal`, `usuarios`.

<details><summary>CreateClientesDto: 24 campos</summary>

Usado por `POST /api/clientes`. Definido en [clientes/dto/create-clientes.dto.ts:5](../../backend/src/clientes/dto/create-clientes.dto.ts#L5).

| Campo | Tipo | Validaciones |
|---|---|---|
| `idClienteBaseC` | number | obligatorio |
| `nomCliente` | string | obligatorio, texto, mín. 1, máx. 60 |
| `rfcC` | string | obligatorio, EsRfc, mín. 12, máx. 13 |
| `idRegimenFiscalC` | number | obligatorio, número, mayor a 0 |
| `idFormaPagoC` | number | obligatorio, número, mayor a 0 |
| `correoC` | string | obligatorio, texto, mín. 1, máx. 50, CorreoNormalizado |
| `codigoPostalC` | string | obligatorio, texto, mín. 1, máx. 10 |
| `idPaisC` | number | obligatorio, número, mayor a 0 |
| `idEstadoC` | number | obligatorio, número, mayor a 0 |
| `municipioC` | string | obligatorio, texto, mín. 1, máx. 250 |
| `coloniaC` | string | obligatorio, texto, mín. 1, máx. 60 |
| `calleC` | string | obligatorio, texto, mín. 1, máx. 60 |
| `numExteriorC` | string | obligatorio, texto, mín. 1, máx. 50 |
| `numInteriorC` | string | opcional, texto, máx. 50 |
| `diasVencimientoC` | number | obligatorio |
| `cuotaAsignadaC` | number | obligatorio |
| `cuotaContenedorUnoC` | number | obligatorio |
| `cuotaContenedorDosC` | number | obligatorio |
| `costoContenedorSecoSafeC` | number | opcional |
| `costoContenedorRefrigeradoSafeC` | number | opcional |
| `costoContenedorIsotanqueSafeC` | number | opcional |
| `costoMinimoSafelinkC` | number | opcional |
| `idUsuarioC` | number | obligatorio |
| `isDefaultC` | boolean | booleano |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "idClienteBaseC": 1,
  "nomCliente": "TEXTO",
  "rfcC": "XAXX010101000",
  "idRegimenFiscalC": 1,
  "idFormaPagoC": 1,
  "correoC": "contacto@ejemplo.com",
  "codigoPostalC": "64000",
  "idPaisC": 1,
  "idEstadoC": 1,
  "municipioC": "TEXTO",
  "coloniaC": "TEXTO",
  "calleC": "TEXTO",
  "numExteriorC": "TEXTO",
  "numInteriorC": "TEXTO",
  "diasVencimientoC": 1,
  "cuotaAsignadaC": 100,
  "cuotaContenedorUnoC": 100,
  "cuotaContenedorDosC": 100,
  "costoContenedorSecoSafeC": 100,
  "costoContenedorRefrigeradoSafeC": 100,
  "costoContenedorIsotanqueSafeC": 100,
  "costoMinimoSafelinkC": 100,
  "idUsuarioC": 1,
  "isDefaultC": false
}
```

</details>

<details><summary>UpdateClientesDto: 22 campos</summary>

Usado por `PATCH /api/clientes/:id`. Definido en [clientes/dto/update-clientes.dto.ts:4](../../backend/src/clientes/dto/update-clientes.dto.ts#L4).

| Campo | Tipo | Validaciones |
|---|---|---|
| `idClienteBaseC` | number | obligatorio |
| `nomCliente` | string | obligatorio, texto, mín. 1, máx. 60 |
| `rfcC` | string | obligatorio, EsRfc, mín. 12, máx. 13 |
| `idRegimenFiscalC` | number | obligatorio, número, mayor a 0 |
| `idFormaPagoC` | number | obligatorio, número, mayor a 0 |
| `correoC` | string | obligatorio, texto, mín. 1, máx. 50, CorreoNormalizado |
| `codigoPostalC` | string | obligatorio, texto, mín. 1, máx. 10 |
| `idPaisC` | number | obligatorio, número, mayor a 0 |
| `idEstadoC` | number | obligatorio, número, mayor a 0 |
| `municipioC` | string | obligatorio, texto, mín. 1, máx. 250 |
| `coloniaC` | string | obligatorio, texto, mín. 1, máx. 60 |
| `calleC` | string | obligatorio, texto, mín. 1, máx. 60 |
| `numExteriorC` | string | obligatorio, texto, mín. 1, máx. 50 |
| `numInteriorC` | string | opcional, texto, máx. 50 |
| `diasVencimientoC` | number | obligatorio |
| `cuotaAsignadaC` | number | obligatorio |
| `cuotaContenedorUnoC` | number | obligatorio |
| `cuotaContenedorDosC` | number | obligatorio |
| `costoContenedorSecoSafeC` | number | opcional |
| `costoContenedorRefrigeradoSafeC` | number | opcional |
| `costoContenedorIsotanqueSafeC` | number | opcional |
| `costoMinimoSafelinkC` | number | opcional |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "idClienteBaseC": 1,
  "nomCliente": "TEXTO",
  "rfcC": "XAXX010101000",
  "idRegimenFiscalC": 1,
  "idFormaPagoC": 1,
  "correoC": "contacto@ejemplo.com",
  "codigoPostalC": "64000",
  "idPaisC": 1,
  "idEstadoC": 1,
  "municipioC": "TEXTO",
  "coloniaC": "TEXTO",
  "calleC": "TEXTO",
  "numExteriorC": "TEXTO",
  "numInteriorC": "TEXTO",
  "diasVencimientoC": 1,
  "cuotaAsignadaC": 100,
  "cuotaContenedorUnoC": 100,
  "cuotaContenedorDosC": 100,
  "costoContenedorSecoSafeC": 100,
  "costoContenedorRefrigeradoSafeC": 100,
  "costoContenedorIsotanqueSafeC": 100,
  "costoMinimoSafelinkC": 100
}
```

</details>

### Codigo postal

Controlador: [codigo-postal/codigo-postal.controller.ts](../../backend/src/codigo-postal/codigo-postal.controller.ts). Servicio: [codigo-postal/codigo-postal.service.ts](../../backend/src/codigo-postal/codigo-postal.service.ts).

Descarga unas 157 mil filas (REN-01).

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `GET /api/codigo-postal` | [12](../../backend/src/codigo-postal/codigo-postal.controller.ts#L12) | Sesión | — | 200 · Arreglo de filas de `codigo_postal` | Sí |
| `GET /api/codigo-postal/buscar` | [18](../../backend/src/codigo-postal/codigo-postal.controller.ts#L18) | Sesión | consulta `BuscarCodigoPostalDto` | 200 · Arreglo de filas de `codigo_postal` | Sí |

**Tablas que usa el módulo:** `codigo_postal`.

<details><summary>BuscarCodigoPostalDto: 1 campos</summary>

Usado por `GET /api/codigo-postal/buscar`. Definido en [codigo-postal/dto/buscar-codigo-postal.dto.ts:4](../../backend/src/codigo-postal/dto/buscar-codigo-postal.dto.ts#L4).

| Campo | Tipo | Validaciones |
|---|---|---|
| `q` | string | texto, formato definido |

Ejemplo con la forma del DTO y valores ficticios:

```
/api/codigo-postal/buscar?q=TEXTO
```

</details>

### Comisionista cliente

Controlador: [comisionista-cliente/comisionista-cliente.controller.ts](../../backend/src/comisionista-cliente/comisionista-cliente.controller.ts). Servicio: [comisionista-cliente/comisionista-cliente.service.ts](../../backend/src/comisionista-cliente/comisionista-cliente.service.ts).

`GET /:id` recibe el id del cliente. `DELETE` borra la fila.

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `POST /api/comisionista-cliente` | [18](../../backend/src/comisionista-cliente/comisionista-cliente.controller.ts#L18) | Sesión de personal (perfil 3 rechazado) | cuerpo `CreateComisionistaClienteDto` | 201 · Fila de `bitacora` del movimiento | Sí |
| `GET /api/comisionista-cliente/:id` | [25](../../backend/src/comisionista-cliente/comisionista-cliente.controller.ts#L25) | Sesión + datos de su cliente (perfil 3) | ruta `id` (entero) | 200 · Arreglo de filas de `comisionista_cliente` | Sí |
| `DELETE /api/comisionista-cliente/:id` | [32](../../backend/src/comisionista-cliente/comisionista-cliente.controller.ts#L32) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero) | 200 · Fila de `bitacora` del movimiento | Sí |

**Errores propios del servicio**

| Endpoint | Códigos y mensajes |
|---|---|
| `POST /` | **409** El comisionista ya existe; **503** Error al registrar el comisionista |
| `DELETE /:id` | **404** El comisionista no existe; **503** Error al eliminar el comisionista |

**Tablas que usa el módulo:** `comisionista_cliente`, `comisionistas`.

<details><summary>CreateComisionistaClienteDto: 2 campos</summary>

Usado por `POST /api/comisionista-cliente`. Definido en [comisionista-cliente/dto/create-comisionista-cliente.dto.ts:3](../../backend/src/comisionista-cliente/dto/create-comisionista-cliente.dto.ts#L3).

| Campo | Tipo | Validaciones |
|---|---|---|
| `idClienteCC` | number | obligatorio |
| `idComisionistaCC` | number | obligatorio |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "idClienteCC": 1,
  "idComisionistaCC": 1
}
```

</details>

### Comisionistas

Controlador: [comisionistas/comisionistas.controller.ts](../../backend/src/comisionistas/comisionistas.controller.ts). Servicio: [comisionistas/comisionistas.service.ts](../../backend/src/comisionistas/comisionistas.service.ts).

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `POST /api/comisionistas` | [14](../../backend/src/comisionistas/comisionistas.controller.ts#L14) | Sesión de personal (perfil 3 rechazado) | cuerpo `CreateComisionistasDto` | 201 · Fila de `bitacora` del movimiento | Sí |
| `GET /api/comisionistas` | [20](../../backend/src/comisionistas/comisionistas.controller.ts#L20) | Sesión | — | 200 · Arreglo de filas de `comisionistas` | Sí |
| `PATCH /api/comisionistas/:id` | [31](../../backend/src/comisionistas/comisionistas.controller.ts#L31) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero); cuerpo `UpdateComisionistasDto` | 200 · Fila de `bitacora` del movimiento | Sí |
| `DELETE /api/comisionistas/:id` | [38](../../backend/src/comisionistas/comisionistas.controller.ts#L38) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero) | 200 · Fila de `bitacora` del movimiento | Sí |

**Errores propios del servicio**

| Endpoint | Códigos y mensajes |
|---|---|
| `POST /` | **503** Error al registrar al comisionista |
| `PATCH /:id` | **404** El comisionista no existe; **503** Error al actualizar el comisionista |
| `DELETE /:id` | **404** El comisionista no existe; **503** Error al eliminar el comisionista |

**Tablas que usa el módulo:** `comisionistas`.

<details><summary>CreateComisionistasDto: 1 campos</summary>

Usado por `POST /api/comisionistas`. Definido en [comisionistas/dto/create-comisionistas.dto.ts:3](../../backend/src/comisionistas/dto/create-comisionistas.dto.ts#L3).

| Campo | Tipo | Validaciones |
|---|---|---|
| `nomComisionista` | string | obligatorio, texto, mín. 1, máx. 60 |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "nomComisionista": "TEXTO"
}
```

</details>

<details><summary>UpdateComisionistasDto: 1 campos</summary>

Usado por `PATCH /api/comisionistas/:id`. Definido en [comisionistas/dto/update-comisionistas.dto.ts:3](../../backend/src/comisionistas/dto/update-comisionistas.dto.ts#L3).

| Campo | Tipo | Validaciones |
|---|---|---|
| `nomComisionista` | string | obligatorio, texto, mín. 1, máx. 60 |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "nomComisionista": "TEXTO"
}
```

</details>

### Comodities

Controlador: [comodities/comodities.controller.ts](../../backend/src/comodities/comodities.controller.ts). Servicio: [comodities/comodities.service.ts](../../backend/src/comodities/comodities.service.ts).

La búsqueda en Safelink se cancela a los 5 s y regresa `0`.

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `GET /api/comodities` | [14](../../backend/src/comodities/comodities.controller.ts#L14) | Sesión | — | 200 · Arreglo de filas de `comodities` | Sí |
| `GET /api/comodities/get-commodity-safelink/:mercancia` | [19](../../backend/src/comodities/comodities.controller.ts#L19) | Sesión | ruta `mercancia` (string) | 200 · Número: id de la mercancía en Safelink, o `0` si no hay coincidencia o vence el tiempo | Sí |

**Errores propios del servicio**

| Endpoint | Códigos y mensajes |
|---|---|
| `GET /get-commodity-safelink/:mercancia` | **404** Usuario no encontrado · El usuario no tiene una contraseña definida para Safelink; **502** Error (Obtenemos el tipo de cambio de safelink): … · Error (la obtención del token de SafeLink): … |

**Tablas que usa el módulo:** `comodities`, `usuarios`.

### Contenedores

Controlador: [contenedores/contenedores.controller.ts](../../backend/src/contenedores/contenedores.controller.ts). Servicio: [contenedores/contenedores.service.ts](../../backend/src/contenedores/contenedores.service.ts).

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `GET /api/contenedores` | [12](../../backend/src/contenedores/contenedores.controller.ts#L12) | Sesión | — | 200 · Arreglo de filas de `contenedores` | Sí |

**Tablas que usa el módulo:** `contenedores`.

### Cotizaciones

Controlador: [cotizaciones/cotizaciones.controller.ts](../../backend/src/cotizaciones/cotizaciones.controller.ts). Servicio: [cotizaciones/cotizaciones.service.ts](../../backend/src/cotizaciones/cotizaciones.service.ts).

El perfil 3 solo accede a las que creó. Importes calculados en el navegador (VAL-04).

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `POST /api/cotizaciones` | [18](../../backend/src/cotizaciones/cotizaciones.controller.ts#L18) | Sesión (filtra por cliente base en el servicio) | cuerpo `CreateCotizacionesDto` | 201 · Entidad `cotizaciones` guardada | Sí |
| `GET /api/cotizaciones/agentes` | [24](../../backend/src/cotizaciones/cotizaciones.controller.ts#L24) | Sesión (filtra por cliente base en el servicio) | — | 200 · Arreglo de clientes y agentes: `{ tipo, idCliente, nombre, contacto, telefono, correo, … }` | Sí |
| `GET /api/cotizaciones` | [30](../../backend/src/cotizaciones/cotizaciones.controller.ts#L30) | Sesión de personal (perfil 3 rechazado) | — | 200 · Arreglo de filas de `cotizaciones` | Sí |
| `GET /api/cotizaciones/activas-mercancia` | [36](../../backend/src/cotizaciones/cotizaciones.controller.ts#L36) | Sesión de personal (perfil 3 rechazado) | — | 200 · Arreglo de filas de `cotizaciones` | Sí |
| `GET /api/cotizaciones/activas-contenedor` | [42](../../backend/src/cotizaciones/cotizaciones.controller.ts#L42) | Sesión de personal (perfil 3 rechazado) | — | 200 · Arreglo de filas de `cotizaciones` | Sí |
| `GET /api/cotizaciones/listado` | [48](../../backend/src/cotizaciones/cotizaciones.controller.ts#L48) | Sesión (**sin validar propiedad**) | consulta `ConsultaPaginadaDto` | 200 · Arreglo de filas de `usuarios` | **No** |
| `GET /api/cotizaciones/:id` | [54](../../backend/src/cotizaciones/cotizaciones.controller.ts#L54) | Sesión (usa el usuario del token; ignora el id) | ruta `id` (entero) | 200 · Arreglo de filas de `cotizaciones` | Sí |
| `POST /api/cotizaciones/send-mail/:id` | [61](../../backend/src/cotizaciones/cotizaciones.controller.ts#L61) | Sesión + datos de su cliente (perfil 3) | ruta `id` (entero) | 200 · Fila de `bitacora` del movimiento | Sí |
| `GET /api/cotizaciones/send-mail/:id` | [68](../../backend/src/cotizaciones/cotizaciones.controller.ts#L68) | Sesión + datos de su cliente (perfil 3) | ruta `id` (entero) | 200 · Cotización con estatus 2 | **No** |
| `GET /api/cotizaciones/download-pdf/:id` | [75](../../backend/src/cotizaciones/cotizaciones.controller.ts#L75) | Sesión + datos de su cliente (perfil 3) | ruta `id` (entero) | 200 · Archivo PDF | Sí |
| `PATCH /api/cotizaciones/:id` | [95](../../backend/src/cotizaciones/cotizaciones.controller.ts#L95) | Sesión + datos de su cliente (perfil 3) | ruta `id` (entero); cuerpo `UpdateCotizacionesDto` | 200 · Entidad `cotizaciones` guardada | Sí |
| `DELETE /api/cotizaciones/:id` | [101](../../backend/src/cotizaciones/cotizaciones.controller.ts#L101) | Sesión + datos de su cliente (perfil 3) | ruta `id` (entero) | 200 · Fila de `bitacora` del movimiento | Sí |

**Errores propios del servicio**

| Endpoint | Códigos y mensajes |
|---|---|
| `POST /` | **400** El cliente seleccionado no existe o no tienes acceso a él; **403** Tu usuario no tiene un cliente asignado; **404** Empresa no encontrada |
| `GET /agentes` | **403** Tu usuario no tiene un cliente asignado |
| `POST /send-mail/:id` | **404** No se genero el archivo; **503** Error al editar |
| `GET /send-mail/:id` | **404** No se genero el archivo; **503** Error al editar |
| `GET /download-pdf/:id` | **404** No se genero el archivo |
| `PATCH /:id` | **400** El cliente seleccionado no existe o no tienes acceso a él; **403** Tu usuario no tiene un cliente asignado; **404** La cotizacion no existe · Empresa no encontrada; **503** Error al actualizar la cotizacion |
| `DELETE /:id` | **404** La cotizacion no existe; **503** Error al eliminar la cotizacion |

**Tablas que usa el módulo:** `agentes_cotizacion`, `clientes`, `cotizaciones`, `empresa`, `usuarios`.

<details><summary>CreateCotizacionesDto: 25 campos</summary>

Usado por `POST /api/cotizaciones`. Definido en [cotizaciones/dto/create-cotizaciones.dto.ts:5](../../backend/src/cotizaciones/dto/create-cotizaciones.dto.ts#L5).

| Campo | Tipo | Validaciones |
|---|---|---|
| `idTipoCotizacionCot` | number | obligatorio, número |
| `idUsuarioCot` | number | obligatorio, número |
| `folioCot` | string | opcional |
| `nomClienteCot` | string | obligatorio, texto, mín. 1, máx. 100 |
| `idClienteCot` | number \| null | opcional, entero, mayor a 0 |
| `mercanciaCot` | string | opcional |
| `transporteCot` | string | opcional |
| `monedaCot` | string | opcional |
| `sumaAseguradaCot` | number \| null | opcional |
| `estadoMercanciaCot` | string | opcional |
| `sobredimensionadaCot` | string | opcional |
| `contactoCot` | string | opcional |
| `telefonoContactoCot` | string | opcional |
| `correoContactoCot` | string | opcional, CorreoNormalizado |
| `cuotaSeguroCot` | number | opcional |
| `costoSeguroCot` | number \| null | opcional |
| `ivaSeguroCot` | number \| null | opcional |
| `costoTotalSeguroCot` | number \| null | opcional |
| `costoContenedorSecoCot` | number \| null | opcional |
| `costoContenedorRefrigeradoCot` | number \| null | opcional |
| `costoContenedorIsotanqueCot` | number \| null | opcional |
| `calcularContenedorSecoCot` | number \| null | opcional |
| `calcularContenedorRefrigeradoCot` | number \| null | opcional |
| `calcularContenedorIsotanqueCot` | number \| null | opcional |
| `isCuotaVisibleCot` | boolean | opcional, booleano |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "idTipoCotizacionCot": 1,
  "idUsuarioCot": 1,
  "folioCot": "TEXTO",
  "nomClienteCot": "TEXTO",
  "idClienteCot": 1,
  "mercanciaCot": "TEXTO",
  "transporteCot": "TEXTO",
  "monedaCot": "TEXTO",
  "sumaAseguradaCot": 1,
  "estadoMercanciaCot": "TEXTO",
  "sobredimensionadaCot": "TEXTO",
  "contactoCot": "TEXTO",
  "telefonoContactoCot": "TEXTO",
  "correoContactoCot": "contacto@ejemplo.com",
  "cuotaSeguroCot": 100,
  "costoSeguroCot": 100,
  "ivaSeguroCot": 100,
  "costoTotalSeguroCot": 100,
  "costoContenedorSecoCot": 100,
  "costoContenedorRefrigeradoCot": 100,
  "costoContenedorIsotanqueCot": 100,
  "calcularContenedorSecoCot": 1,
  "calcularContenedorRefrigeradoCot": 1,
  "calcularContenedorIsotanqueCot": 1,
  "isCuotaVisibleCot": false
}
```

</details>

<details><summary>UpdateCotizacionesDto: 23 campos</summary>

Usado por `PATCH /api/cotizaciones/:id`. Definido en [cotizaciones/dto/update-cotizaciones.dto.ts:5](../../backend/src/cotizaciones/dto/update-cotizaciones.dto.ts#L5).

| Campo | Tipo | Validaciones |
|---|---|---|
| `idTipoCotizacionCot` | number | opcional, obligatorio, número |
| `nomClienteCot` | string | opcional, obligatorio, texto, mín. 1, máx. 100 |
| `idClienteCot` | number \| null | opcional, entero, mayor a 0 |
| `mercanciaCot` | string | opcional |
| `transporteCot` | string | opcional |
| `monedaCot` | string | opcional |
| `sumaAseguradaCot` | number \| null | opcional |
| `estadoMercanciaCot` | string | opcional |
| `sobredimensionadaCot` | string | opcional |
| `contactoCot` | string | opcional |
| `telefonoContactoCot` | string | opcional |
| `correoContactoCot` | string | opcional, CorreoNormalizado |
| `cuotaSeguroCot` | number | opcional |
| `costoSeguroCot` | number \| null | opcional |
| `ivaSeguroCot` | number \| null | opcional |
| `costoTotalSeguroCot` | number \| null | opcional |
| `costoContenedorSecoCot` | number \| null | opcional |
| `costoContenedorRefrigeradoCot` | number \| null | opcional |
| `costoContenedorIsotanqueCot` | number \| null | opcional |
| `calcularContenedorSecoCot` | number \| null | opcional |
| `calcularContenedorRefrigeradoCot` | number \| null | opcional |
| `calcularContenedorIsotanqueCot` | number \| null | opcional |
| `isCuotaVisibleCot` | boolean | opcional, booleano |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "idTipoCotizacionCot": 1,
  "nomClienteCot": "TEXTO",
  "idClienteCot": 1,
  "mercanciaCot": "TEXTO",
  "transporteCot": "TEXTO",
  "monedaCot": "TEXTO",
  "sumaAseguradaCot": 1,
  "estadoMercanciaCot": "TEXTO",
  "sobredimensionadaCot": "TEXTO",
  "contactoCot": "TEXTO",
  "telefonoContactoCot": "TEXTO",
  "correoContactoCot": "contacto@ejemplo.com",
  "cuotaSeguroCot": 100,
  "costoSeguroCot": 100,
  "ivaSeguroCot": 100,
  "costoTotalSeguroCot": 100,
  "costoContenedorSecoCot": 100,
  "costoContenedorRefrigeradoCot": 100,
  "costoContenedorIsotanqueCot": 100,
  "calcularContenedorSecoCot": 1,
  "calcularContenedorRefrigeradoCot": 1,
  "calcularContenedorIsotanqueCot": 1,
  "isCuotaVisibleCot": false
}
```

</details>

### Dashboard

Controlador: [dashboard/dashboard.controller.ts](../../backend/src/dashboard/dashboard.controller.ts). Servicio: [dashboard/dashboard.service.ts](../../backend/src/dashboard/dashboard.service.ts).

Solo personal de SAC.

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `GET /api/dashboard/datos-mensuales-pagos-reales` | [13](../../backend/src/dashboard/dashboard.controller.ts#L13) | Sesión de personal (perfil 3 rechazado) | — | 200 · 12 filas `{ mes, anterior, actual }` | Sí |
| `GET /api/dashboard/datos-mensuales-facturado` | [18](../../backend/src/dashboard/dashboard.controller.ts#L18) | Sesión de personal (perfil 3 rechazado) | — | 200 · 12 filas `{ mes, anterior, actual }` | Sí |
| `GET /api/dashboard/cliente-mayor` | [23](../../backend/src/dashboard/dashboard.controller.ts#L23) | Sesión de personal (perfil 3 rechazado) | consulta `RangoFechasDto` | 200 · Hasta 10 `{ nombre, monto, cantidad }`; `monto` llega como texto | Sí |
| `GET /api/dashboard/cliente-no-asegura` | [28](../../backend/src/dashboard/dashboard.controller.ts#L28) | Sesión de personal (perfil 3 rechazado) | — | 200 · `[{ nombre, rfc, fecha }]` | Sí |
| `GET /api/dashboard/clientes-sin-asegurar` | [33](../../backend/src/dashboard/dashboard.controller.ts#L33) | Sesión de personal (perfil 3 rechazado) | — | 200 · `{ dias, clientes: [{ idCliente, nombre, rfc, ultimoCertificado, diasSinAsegurar }] }` | Sí |
| `GET /api/dashboard/clientes-bloqueados` | [38](../../backend/src/dashboard/dashboard.controller.ts#L38) | Sesión de personal (perfil 3 rechazado) | — | 200 · `[{ idCliente, nombre, facturasPendientes, montoAdeudado }]` | Sí |
| `GET /api/dashboard/mercancia-mayor` | [43](../../backend/src/dashboard/dashboard.controller.ts#L43) | Sesión de personal (perfil 3 rechazado) | consulta `RangoFechasDto` | 200 · Hasta 10 `{ nombre, monto, cantidad }`; `monto` llega como texto | Sí |
| `GET /api/dashboard/mercancia-menor` | [48](../../backend/src/dashboard/dashboard.controller.ts#L48) | Sesión de personal (perfil 3 rechazado) | consulta `RangoFechasDto` | 200 · Hasta 10 `{ nombre, monto, cantidad }`, numéricos | Sí |
| `GET /api/dashboard/facturas-vencidas` | [53](../../backend/src/dashboard/dashboard.controller.ts#L53) | Sesión de personal (perfil 3 rechazado) | — | 200 · `[{ folio, nombre, fecha, monto }]` | Sí |
| `GET /api/dashboard/solicitudes-pendientes` | [58](../../backend/src/dashboard/dashboard.controller.ts#L58) | Sesión de personal (perfil 3 rechazado) | — | 200 · `[{ nombre, fecha, tipo }]` | Sí |
| `GET /api/dashboard/categorias` | [63](../../backend/src/dashboard/dashboard.controller.ts#L63) | Sesión de personal (perfil 3 rechazado) | consulta `RangoFechasDto` | 200 · 5 filas `{ titulo, monto, neto, cantidad }` | Sí |

**Tablas que usa el módulo:** `beneficiarios`, `clientes`, `comodities`, `empresa`, `facturas`, `facturas_pagos`, `seguros`.

<details><summary>RangoFechasDto: 2 campos</summary>

Usado por `GET /api/dashboard/cliente-mayor`, `GET /api/dashboard/mercancia-mayor`, `GET /api/dashboard/mercancia-menor`, `GET /api/dashboard/categorias`. Definido en [dashboard/dto/rango-fechas.dto.ts:5](../../backend/src/dashboard/dto/rango-fechas.dto.ts#L5).

| Campo | Tipo | Validaciones |
|---|---|---|
| `fechaIni` | string | formato definido |
| `fechaFin` | string | formato definido |

Ejemplo con la forma del DTO y valores ficticios:

```
/api/dashboard/cliente-mayor?fechaIni=2026-12-11&fechaFin=2026-12-11
```

</details>

### Distribuidor cliente

Controlador: [distribuidor-cliente/distribuidor-cliente.controller.ts](../../backend/src/distribuidor-cliente/distribuidor-cliente.controller.ts). Servicio: [distribuidor-cliente/distribuidor-cliente.service.ts](../../backend/src/distribuidor-cliente/distribuidor-cliente.service.ts).

`GET /:id` recibe el id del cliente. `DELETE` borra la fila.

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `POST /api/distribuidor-cliente` | [18](../../backend/src/distribuidor-cliente/distribuidor-cliente.controller.ts#L18) | Sesión de personal (perfil 3 rechazado) | cuerpo `CreateDistribuidorClienteDto` | 201 · Fila de `bitacora` del movimiento | Sí |
| `GET /api/distribuidor-cliente/:id` | [25](../../backend/src/distribuidor-cliente/distribuidor-cliente.controller.ts#L25) | Sesión + datos de su cliente (perfil 3) | ruta `id` (entero) | 200 · Arreglo de filas de `distribuidor_cliente` | Sí |
| `DELETE /api/distribuidor-cliente/:id` | [32](../../backend/src/distribuidor-cliente/distribuidor-cliente.controller.ts#L32) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero) | 200 · Fila de `bitacora` del movimiento | Sí |

**Errores propios del servicio**

| Endpoint | Códigos y mensajes |
|---|---|
| `POST /` | **409** El distribuidor ya existe; **503** Error al registrar el distribuidor |
| `DELETE /:id` | **404** El distribuidor no existe; **503** Error al eliminar el distribuidor |

**Tablas que usa el módulo:** `distribuidor_cliente`, `distribuidores`.

<details><summary>CreateDistribuidorClienteDto: 2 campos</summary>

Usado por `POST /api/distribuidor-cliente`. Definido en [distribuidor-cliente/dto/create-distribuidor-cliente.dto.ts:3](../../backend/src/distribuidor-cliente/dto/create-distribuidor-cliente.dto.ts#L3).

| Campo | Tipo | Validaciones |
|---|---|---|
| `idClienteDC` | number | obligatorio |
| `idDistribuidorDC` | number | obligatorio |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "idClienteDC": 1,
  "idDistribuidorDC": 1
}
```

</details>

### Distribuidores

Controlador: [distribuidores/distribuidores.controller.ts](../../backend/src/distribuidores/distribuidores.controller.ts). Servicio: [distribuidores/distribuidores.service.ts](../../backend/src/distribuidores/distribuidores.service.ts).

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `POST /api/distribuidores` | [14](../../backend/src/distribuidores/distribuidores.controller.ts#L14) | Sesión de personal (perfil 3 rechazado) | cuerpo `CreateDistribuidoresDto` | 201 · Fila de `bitacora` del movimiento | Sí |
| `GET /api/distribuidores` | [20](../../backend/src/distribuidores/distribuidores.controller.ts#L20) | Sesión | — | 200 · Arreglo de filas de `distribuidores` | Sí |
| `PATCH /api/distribuidores/:id` | [31](../../backend/src/distribuidores/distribuidores.controller.ts#L31) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero); cuerpo `UpdateDistribuidoresDto` | 200 · Fila de `bitacora` del movimiento | Sí |
| `DELETE /api/distribuidores/:id` | [38](../../backend/src/distribuidores/distribuidores.controller.ts#L38) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero) | 200 · Fila de `bitacora` del movimiento | Sí |

**Errores propios del servicio**

| Endpoint | Códigos y mensajes |
|---|---|
| `POST /` | **503** Error al registrar el distribuidor |
| `PATCH /:id` | **404** El distribuidor no existe; **503** Error al actualizar al distribuidor |
| `DELETE /:id` | **404** El distribuidor no existe; **503** Error al eliminar el distribuidor |

**Tablas que usa el módulo:** `distribuidores`.

<details><summary>CreateDistribuidoresDto: 3 campos</summary>

Usado por `POST /api/distribuidores`. Definido en [distribuidores/dto/create-distribuidores.dto.ts:3](../../backend/src/distribuidores/dto/create-distribuidores.dto.ts#L3).

| Campo | Tipo | Validaciones |
|---|---|---|
| `nomDistribuidor` | string | obligatorio, texto, mín. 1, máx. 60 |
| `cuotaAsignadaD` | number | obligatorio |
| `costoMinimoSafelinkD` | number | obligatorio |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "nomDistribuidor": "TEXTO",
  "cuotaAsignadaD": 100,
  "costoMinimoSafelinkD": 100
}
```

</details>

<details><summary>UpdateDistribuidoresDto: 3 campos</summary>

Usado por `PATCH /api/distribuidores/:id`. Definido en [distribuidores/dto/update-distribuidores.dto.ts:3](../../backend/src/distribuidores/dto/update-distribuidores.dto.ts#L3).

| Campo | Tipo | Validaciones |
|---|---|---|
| `nomDistribuidor` | string | obligatorio, texto, mín. 1, máx. 60 |
| `cuotaAsignadaD` | number | obligatorio |
| `costoMinimoSafelinkD` | number | obligatorio |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "nomDistribuidor": "TEXTO",
  "cuotaAsignadaD": 100,
  "costoMinimoSafelinkD": 100
}
```

</details>

### Domicilio cliente

Controlador: [domicilio-cliente/domicilio-cliente.controller.ts](../../backend/src/domicilio-cliente/domicilio-cliente.controller.ts). Servicio: [domicilio-cliente/domicilio-cliente.service.ts](../../backend/src/domicilio-cliente/domicilio-cliente.service.ts).

`GET /:id` recibe el id del cliente; `PATCH` y `DELETE`, el del domicilio. El predeterminado no se puede eliminar.

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `POST /api/domicilio-cliente` | [15](../../backend/src/domicilio-cliente/domicilio-cliente.controller.ts#L15) | Sesión + datos de su cliente (perfil 3) | cuerpo `CreateDomicilioClienteDto` | 201 · Fila de `bitacora` del movimiento | Sí |
| `GET /api/domicilio-cliente/:id` | [22](../../backend/src/domicilio-cliente/domicilio-cliente.controller.ts#L22) | Sesión + datos de su cliente (perfil 3) | ruta `id` (entero) | 200 · Arreglo de filas de `domicilio_cliente` | Sí |
| `PATCH /api/domicilio-cliente/:id` | [33](../../backend/src/domicilio-cliente/domicilio-cliente.controller.ts#L33) | Sesión + datos de su cliente (perfil 3) | ruta `id` (entero); cuerpo `UpdateDomicilioClienteDto` | 200 · Fila de `bitacora` del movimiento | Sí |
| `DELETE /api/domicilio-cliente/:id` | [40](../../backend/src/domicilio-cliente/domicilio-cliente.controller.ts#L40) | Sesión + datos de su cliente (perfil 3) | ruta `id` (entero) | 200 · Fila de `bitacora` del movimiento | Sí |

**Errores propios del servicio**

| Endpoint | Códigos y mensajes |
|---|---|
| `POST /` | **503** Error al registrar el domicilio del cliente |
| `PATCH /:id` | **404** El domicilio cliente no existe; **503** Error al actualizar el domicilio del cliente |
| `DELETE /:id` | **404** El domicilio cliente no existe; **409** Para eliminar este domicilio, primero haga otro predeterminado; **503** Error al eliminar el domicilio del cliente |

**Tablas que usa el módulo:** `domicilio_cliente`, `estados`, `paises`.

<details><summary>CreateDomicilioClienteDto: 11 campos</summary>

Usado por `POST /api/domicilio-cliente`. Definido en [domicilio-cliente/dto/create-domicilio-cliente.dto.ts:3](../../backend/src/domicilio-cliente/dto/create-domicilio-cliente.dto.ts#L3).

| Campo | Tipo | Validaciones |
|---|---|---|
| `idClienteDC` | number | obligatorio, número, mayor a 0 |
| `codigoPostalDC` | string | obligatorio, texto, mín. 1, máx. 10 |
| `idPaisDC` | number | obligatorio, número, mayor a 0 |
| `idEstadoDC` | number | obligatorio, número, mayor a 0 |
| `municipioDC` | string | obligatorio, texto, mín. 1, máx. 250 |
| `coloniaDC` | string | obligatorio, texto, mín. 1, máx. 60 |
| `calleDC` | string | obligatorio, texto, mín. 1, máx. 60 |
| `numExteriorDC` | string | obligatorio, texto, mín. 1, máx. 50 |
| `numInteriorDC` | string | opcional, texto, máx. 50 |
| `diasVencimientoDC` | number | obligatorio |
| `isDefaultDC` | boolean | booleano |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "idClienteDC": 1,
  "codigoPostalDC": "64000",
  "idPaisDC": 1,
  "idEstadoDC": 1,
  "municipioDC": "TEXTO",
  "coloniaDC": "TEXTO",
  "calleDC": "TEXTO",
  "numExteriorDC": "TEXTO",
  "numInteriorDC": "TEXTO",
  "diasVencimientoDC": 1,
  "isDefaultDC": false
}
```

</details>

<details><summary>UpdateDomicilioClienteDto: 11 campos</summary>

Usado por `PATCH /api/domicilio-cliente/:id`. Definido en [domicilio-cliente/dto/update-domicilio-cliente.dto.ts:3](../../backend/src/domicilio-cliente/dto/update-domicilio-cliente.dto.ts#L3).

| Campo | Tipo | Validaciones |
|---|---|---|
| `idClienteDC` | number | opcional, obligatorio, número, mayor a 0 |
| `codigoPostalDC` | string | opcional, obligatorio, texto, mín. 1, máx. 10 |
| `idPaisDC` | number | obligatorio, número, mayor a 0 |
| `idEstadoDC` | number | obligatorio, número, mayor a 0 |
| `municipioDC` | string | obligatorio, texto, mín. 1, máx. 250 |
| `coloniaDC` | string | opcional, obligatorio, texto, mín. 1, máx. 60 |
| `calleDC` | string | opcional, obligatorio, texto, mín. 1, máx. 60 |
| `numExteriorDC` | string | opcional, obligatorio, texto, mín. 1, máx. 50 |
| `numInteriorDC` | string | opcional, texto, máx. 50 |
| `diasVencimientoDC` | number | opcional, obligatorio |
| `isDefaultDC` | boolean | opcional, booleano |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "idClienteDC": 1,
  "codigoPostalDC": "64000",
  "idPaisDC": 1,
  "idEstadoDC": 1,
  "municipioDC": "TEXTO",
  "coloniaDC": "TEXTO",
  "calleDC": "TEXTO",
  "numExteriorDC": "TEXTO",
  "numInteriorDC": "TEXTO",
  "diasVencimientoDC": 1,
  "isDefaultDC": false
}
```

</details>

### Embarques

Controlador: [embarques/embarques.controller.ts](../../backend/src/embarques/embarques.controller.ts). Servicio: [embarques/embarques.service.ts](../../backend/src/embarques/embarques.service.ts).

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `GET /api/embarques` | [12](../../backend/src/embarques/embarques.controller.ts#L12) | Sesión | — | 200 · Arreglo de filas de `embarques` | Sí |

**Tablas que usa el módulo:** `embarques`.

### Empaques

Controlador: [empaques/empaques.controller.ts](../../backend/src/empaques/empaques.controller.ts). Servicio: [empaques/empaques.service.ts](../../backend/src/empaques/empaques.service.ts).

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `POST /api/empaques` | [14](../../backend/src/empaques/empaques.controller.ts#L14) | Sesión de personal (perfil 3 rechazado) | cuerpo `CreateEmpaquesDto` | 201 · Fila de `bitacora` del movimiento | Sí |
| `GET /api/empaques` | [20](../../backend/src/empaques/empaques.controller.ts#L20) | Sesión | — | 200 · Arreglo de filas de `empaques` | Sí |
| `PATCH /api/empaques/:id` | [27](../../backend/src/empaques/empaques.controller.ts#L27) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero); cuerpo `UpdateEmpaquesDto` | 200 · Fila de `bitacora` del movimiento | Sí |
| `DELETE /api/empaques/:id` | [34](../../backend/src/empaques/empaques.controller.ts#L34) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero) | 200 · Fila de `bitacora` del movimiento | Sí |

**Errores propios del servicio**

| Endpoint | Códigos y mensajes |
|---|---|
| `POST /` | **503** Error al registrar el empaque |
| `PATCH /:id` | **404** El empaque no existe; **503** Error al actualizar el empaque |
| `DELETE /:id` | **404** El empaque no existe; **503** Error al eliminar el empaque |

**Tablas que usa el módulo:** `empaques`.

<details><summary>CreateEmpaquesDto: 1 campos</summary>

Usado por `POST /api/empaques`. Definido en [empaques/dto/create-empaques.dto.ts:3](../../backend/src/empaques/dto/create-empaques.dto.ts#L3).

| Campo | Tipo | Validaciones |
|---|---|---|
| `nomEmpaque` | string | obligatorio, texto, mín. 1, máx. 100 |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "nomEmpaque": "TEXTO"
}
```

</details>

<details><summary>UpdateEmpaquesDto: 1 campos</summary>

Usado por `PATCH /api/empaques/:id`. Definido en [empaques/dto/update-empaques.dto.ts:3](../../backend/src/empaques/dto/update-empaques.dto.ts#L3).

| Campo | Tipo | Validaciones |
|---|---|---|
| `nomEmpaque` | string | obligatorio, texto, mín. 1, máx. 100 |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "nomEmpaque": "TEXTO"
}
```

</details>

### Empresa

Controlador: [empresa/empresa.controller.ts](../../backend/src/empresa/empresa.controller.ts). Servicio: [empresa/empresa.service.ts](../../backend/src/empresa/empresa.service.ts).

El id de la URL no cambia el registro: solo existe la empresa 1. Contiene IVA, costos y porcentajes de comisión.

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `GET /api/empresa` | [14](../../backend/src/empresa/empresa.controller.ts#L14) | Sesión | — | 200 · Objeto `empresa` (id 1) | Sí |
| `PATCH /api/empresa/:id` | [20](../../backend/src/empresa/empresa.controller.ts#L20) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero); cuerpo `UpdateEmpresaDto` | 200 · Fila de `bitacora` del movimiento | Sí |

**Errores propios del servicio**

| Endpoint | Códigos y mensajes |
|---|---|
| `PATCH /:id` | **404** La empresa no existe; **503** Error al actualizar la empresa |

**Tablas que usa el módulo:** `empresa`.

<details><summary>UpdateEmpresaDto: 19 campos</summary>

Usado por `PATCH /api/empresa/:id`. Definido en [empresa/dto/update-empresa.dto.ts:3](../../backend/src/empresa/dto/update-empresa.dto.ts#L3).

| Campo | Tipo | Validaciones |
|---|---|---|
| `razonSocialE` | string | obligatorio, texto, mín. 1, máx. 200 |
| `rfcE` | string | obligatorio, texto, mín. 12, máx. 13 |
| `codigoPostalE` | string | obligatorio, texto, mín. 1, máx. 10 |
| `estadoE` | string | obligatorio, texto, mín. 1, máx. 300 |
| `municipioE` | string | obligatorio, texto, mín. 1, máx. 300 |
| `coloniaE` | string | obligatorio, texto, mín. 1, máx. 100 |
| `calleE` | string | obligatorio, texto, mín. 1, máx. 100 |
| `numeroExtE` | string | obligatorio, texto, mín. 1, máx. 50 |
| `numeroIntE` | string | opcional |
| `costoContenedorSecoSafeSacE` | number | obligatorio |
| `costoContenedorRefrigeradoSafeSacE` | number | obligatorio |
| `costoContenedorIsotanqueSafeSacE` | number | obligatorio |
| `costoMinimoCargaSafeSacE` | number | obligatorio |
| `cuotaIvaE` | number | obligatorio |
| `serieE` | number | obligatorio |
| `porcentajeComisionComisionistaE` | number | obligatorio |
| `cuotaCuotaMinimaE` | number | opcional, número, mín. 0, máx. 100 |
| `diasSinAsegurarE` | number | opcional, entero, mín. 1, máx. 365 |
| `costoMonitoreoSatelitalE` | number | opcional, número, mín. 0 |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "razonSocialE": "TEXTO",
  "rfcE": "XAXX010101000",
  "codigoPostalE": "64000",
  "estadoE": "TEXTO",
  "municipioE": "TEXTO",
  "coloniaE": "TEXTO",
  "calleE": "TEXTO",
  "numeroExtE": "TEXTO",
  "numeroIntE": "TEXTO",
  "costoContenedorSecoSafeSacE": 100,
  "costoContenedorRefrigeradoSafeSacE": 100,
  "costoContenedorIsotanqueSafeSacE": 100,
  "costoMinimoCargaSafeSacE": 100,
  "cuotaIvaE": 100,
  "serieE": 1,
  "porcentajeComisionComisionistaE": 1,
  "cuotaCuotaMinimaE": 100,
  "diasSinAsegurarE": 1,
  "costoMonitoreoSatelitalE": 100
}
```

</details>

### Estados

Controlador: [estados/estados.controller.ts](../../backend/src/estados/estados.controller.ts). Servicio: [estados/estados.service.ts](../../backend/src/estados/estados.service.ts).

`:id` es el país.

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `GET /api/estados` | [12](../../backend/src/estados/estados.controller.ts#L12) | Sesión | — | 200 · Arreglo de filas de `estados` | **No** |
| `GET /api/estados/:id` | [17](../../backend/src/estados/estados.controller.ts#L17) | Sesión | ruta `id` (entero) | 200 · Arreglo de filas de `estados` | Sí |

**Tablas que usa el módulo:** `estados`.

### Facturas

Controlador: [facturas/facturas.controller.ts](../../backend/src/facturas/facturas.controller.ts). Servicio: [facturas/facturas.service.ts](../../backend/src/facturas/facturas.service.ts).

Timbra y cancela en SICOFI. Ver BD-03, BD-04, BD-05 y VAL-02.

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `POST /api/facturas` | [34](../../backend/src/facturas/facturas.controller.ts#L34) | Sesión de personal (perfil 3 rechazado) | cuerpo `CreateFacturasDto` | 201 · `"ok"` | Sí |
| `POST /api/facturas/seguros` | [41](../../backend/src/facturas/facturas.controller.ts#L41) | Sesión de personal (perfil 3 rechazado) | cuerpo `InicioFacturasSegurosDto` | 201 · `"ok"` | Sí |
| `POST /api/facturas/solicitud-libre` | [47](../../backend/src/facturas/facturas.controller.ts#L47) | Sesión; perfil 3 rechazado | cuerpo `SolicitudLibreDto` | 201 · `{ "idFactura": 1 }` | Sí |
| `PATCH /api/facturas/solicitud-libre/:id` | [53](../../backend/src/facturas/facturas.controller.ts#L53) | Sesión; perfil 3 rechazado | ruta `id` (entero); cuerpo `SolicitudLibreDto` | 200 · `{ "idFactura": 1 }` | Sí |
| `GET /api/facturas/conceptos/:id` | [60](../../backend/src/facturas/facturas.controller.ts#L60) | Sesión + datos de su cliente (perfil 3) | ruta `id` (entero) | 200 · Arreglo de conceptos con tasas e importes | Sí |
| `POST /api/facturas/cancelar` | [66](../../backend/src/facturas/facturas.controller.ts#L66) | Sesión de personal (perfil 3 rechazado) | cuerpo `CancelFacturaDto` | 201 · Fila de `bitacora` del movimiento | Sí |
| `POST /api/facturas/complemento-pago` | [73](../../backend/src/facturas/facturas.controller.ts#L73) | Sesión de personal (perfil 3 rechazado) | cuerpo `FacturaAbonoDto[]` | 201 · `"ok"` | Sí |
| `POST /api/facturas/solicitar-factura` | [85](../../backend/src/facturas/facturas.controller.ts#L85) | Sesión de personal (perfil 3 rechazado) | consulta `ids` (uno o varios) | 200 · Fila de `bitacora` del movimiento | Sí |
| `GET /api/facturas/solicitar-factura` | [93](../../backend/src/facturas/facturas.controller.ts#L93) | Sesión de personal (perfil 3 rechazado) | consulta `ids` (uno o varios) | 200 · `"ok"` | **No** |
| `POST /api/facturas/procesar-facturas-pue` | [102](../../backend/src/facturas/facturas.controller.ts#L102) | Sesión de personal (perfil 3 rechazado) | consulta `ids` (uno o varios) | 200 · Fila de `bitacora` del movimiento | Sí |
| `GET /api/facturas/procesar-facturas-pue` | [109](../../backend/src/facturas/facturas.controller.ts#L109) | Sesión de personal (perfil 3 rechazado) | consulta `ids` (uno o varios) | 200 · `"ok"` | **No** |
| `GET /api/facturas/facturas-complementos-pago` | [120](../../backend/src/facturas/facturas.controller.ts#L120) | Sesión + datos de su cliente (perfil 3) | consulta `ids` (uno o varios) | 200 · Arreglo de facturas con saldo | Sí |
| `GET /api/facturas/listado` | [129](../../backend/src/facturas/facturas.controller.ts#L129) | Sesión (**sin validar propiedad**) | consulta `ConsultaPaginadaDto` | 200 · Arreglo de filas de `seguros` | **No** |
| `GET /api/facturas/adeudos-cliente` | [136](../../backend/src/facturas/facturas.controller.ts#L136) | Sesión (solo perfil 3) | — | 200 · `[{ idFactura, folio, nomCliente, fechaVencimiento, vencida, restaF }]` | Sí |
| `GET /api/facturas` | [146](../../backend/src/facturas/facturas.controller.ts#L146) | Sesión de personal (perfil 3 rechazado) | — | 200 · Arreglo de facturas (ver 13) | Sí |
| `GET /api/facturas/:id` | [152](../../backend/src/facturas/facturas.controller.ts#L152) | Sesión (usa el usuario del token; ignora el id) | ruta `id` (entero) | 200 · Arreglo de facturas (ver 13) | Sí |
| `GET /api/facturas/detalles/:id` | [158](../../backend/src/facturas/facturas.controller.ts#L158) | Sesión + datos de su cliente (perfil 3) | ruta `id` (entero) | 200 · Una factura (ver 13) | Sí |
| `GET /api/facturas/download-pdf/:id` | [164](../../backend/src/facturas/facturas.controller.ts#L164) | Sesión + datos de su cliente (perfil 3) | ruta `id` (entero) | 200 · Archivo PDF | **No** |
| `GET /api/facturas/download-xml/:id` | [171](../../backend/src/facturas/facturas.controller.ts#L171) | Sesión + datos de su cliente (perfil 3) | ruta `id` (entero) | 200 · Archivo XML | **No** |
| `GET /api/facturas/download-zip/:id` | [178](../../backend/src/facturas/facturas.controller.ts#L178) | Sesión + datos de su cliente (perfil 3) | ruta `id` (entero) | 200 · Archivo ZIP con PDF y XML | Sí |
| `PATCH /api/facturas/fijar/:id` | [195](../../backend/src/facturas/facturas.controller.ts#L195) | Sesión + datos de su cliente (perfil 3) | ruta `id` (entero) | 200 · Fila de `bitacora` del movimiento | Sí |
| `GET /api/facturas/fijar/:id` | [201](../../backend/src/facturas/facturas.controller.ts#L201) | Sesión + datos de su cliente (perfil 3) | ruta `id` (entero) | 200 · `true` o `false`: nuevo valor | **No** |
| `GET /api/facturas/listar-facturas-solicitudes/:id` | [207](../../backend/src/facturas/facturas.controller.ts#L207) | Sesión + datos de su cliente (perfil 3) | ruta `id` (entero) | 200 · Seguros de la factura, o facturas cubiertas si es complemento; `[]` en facturas libres | Sí |
| `GET /api/facturas/listar-pagos-facturas/:id` | [213](../../backend/src/facturas/facturas.controller.ts#L213) | Sesión + datos de su cliente (perfil 3) | ruta `id` (entero) | 200 · Arreglo de complementos con `pagoFP` | Sí |
| `DELETE /api/facturas/eliminar/:id` | [219](../../backend/src/facturas/facturas.controller.ts#L219) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero) | 200 · Fila de `bitacora` del movimiento | Sí |

**Errores propios del servicio**

| Endpoint | Códigos y mensajes |
|---|---|
| `POST /` | **404** No existe la factura · No existe la empresa · No existe la forma de pago · No existe el uso de CFDI · No existe el cliente · Selecciona la clave del producto del SAT; **409** La solicitud ya fue facturada o cancelada · La solicitud no tiene conceptos; **500** La factura se timbró en SICOFI (UUID …) pero no se pudo guardar en el sistema. No la vuelvas a facturar y avisa al administrador.; **502** Error (Facturar en SICOFI): … · Error (Obtener token de SICOFI): …; **503** No se pudo obtener el token |
| `POST /seguros` | **404** No existe el seguro · No existe la empresa · No existe la forma de pago · Selecciona la clave del producto del SAT · No existe el uso de CFDI · No existe el cliente; **409** El seguro … no está calculado o ya tiene una factura; **500** La factura se timbró en SICOFI (UUID …) pero no se pudo guardar en el sistema. No la vuelvas a facturar y avisa al administrador.; **502** Error (Facturar en SICOFI): … · Error (Obtener token de SICOFI): …; **503** No se pudo obtener el token |
| `POST /solicitud-libre` | **400** El total de la factura debe ser mayor a 0; **404** La clave SAT del concepto … no existe · No existe el cliente; **409** El cliente está inactivo |
| `PATCH /solicitud-libre/:id` | **400** El total de la factura debe ser mayor a 0; **404** La solicitud no existe · La clave SAT del concepto … no existe · No existe el cliente; **409** La solicitud ya fue facturada y no se puede modificar · El cliente está inactivo |
| `POST /cancelar` | **404** No existe el motivo de cancelacion · No existe la factura; **409** Solo se puede cancelar una factura timbrada y vigente · La factura tiene complementos de pago vigentes. Cancela primero los complementos de pago; **500** La factura se canceló en SICOFI (UUID …) pero no se pudo actualizar en el sistema. Avisa al administrador.; **502** Error (Cancelar factura): … · Error (Obtener token de SICOFI): …; **503** No se pudo obtener el token |
| `POST /complemento-pago` | **400** Selecciona al menos una factura · Una factura aparece más de una vez en el complemento · Todas las facturas del complemento deben ser del mismo cliente · El abono de la factura … debe ser mayor a 0 y máximo …; **404** No existe la factura · No existe la empresa · No existe el cliente · No existe la forma de pago; **409** La factura … no está pendiente de pago · La factura … no es PPD; **500** La factura se timbró en SICOFI (UUID …) pero no se pudo guardar en el sistema. No la vuelvas a facturar y avisa al administrador.; **502** Error (Generar complemento de pago): … · Error (Obtener token de SICOFI): …; **503** No se pudo obtener el token |
| `POST /solicitar-factura` | **400** Todos los seguros de la solicitud deben ser del mismo cliente; **404** No existe el seguro; **409** El seguro … no está calculado o ya tiene una factura |
| `GET /solicitar-factura` | **400** Todos los seguros de la solicitud deben ser del mismo cliente; **404** No existe el seguro; **409** El seguro … no está calculado o ya tiene una factura |
| `POST /procesar-facturas-pue` | **404** La factura no existe; **409** La factura … no está pendiente de pago · La factura … no es PUE |
| `GET /procesar-facturas-pue` | **404** La factura no existe; **409** La factura … no está pendiente de pago · La factura … no es PUE |
| `GET /facturas-complementos-pago` | **404** No existe la factura |
| `GET /listado` | **404** No existe el usuario |
| `GET /adeudos-cliente` | **403** Solo disponible para el personal del cliente; **404** No existe el usuario |
| `GET /:id` | **404** No existe el usuario |
| `GET /download-pdf/:id` | **404** La factura no existe; **409** La factura aún no está timbrada; **502** Error (Obtener PDF de la factura en SICOFI): … · Error (Obtener token de SICOFI): …; **503** No se pudo obtener el token |
| `GET /download-xml/:id` | **404** La factura no tiene XML guardado · La factura no existe; **409** La factura aún no está timbrada |
| `GET /download-zip/:id` | **404** La factura no existe · La factura no tiene XML guardado; **409** La factura aún no está timbrada; **502** Error (Obtener PDF de la factura en SICOFI): … · Error (Obtener token de SICOFI): …; **503** No se pudo obtener el token |
| `PATCH /fijar/:id` | **404** La factura no existe |
| `GET /fijar/:id` | **404** La factura no existe |
| `GET /listar-facturas-solicitudes/:id` | **404** No existe la factura |
| `DELETE /eliminar/:id` | **404** No existe la factura; **409** Solo se pueden eliminar solicitudes sin facturar |

**Tablas que usa el módulo:** `asegurados`, `beneficiarios`, `buques`, `carreteras`, `clave_producto_sat`, `cliente_base`, `clientes`, `comodities`, `contenedores`, `domicilio_cliente`, `embarques`, `empaques`, `empresa`, `estados`, `factura_conceptos`, `facturas`, `facturas_pagos`, `forma_pago`, `linea_transporte`, `monedas`, `motivo_cancelacion`, `paises`, `proceso`, `puerto_aeropuerto`, `seguros`, `transportes`, `transportistas`, `traslados`, `ubicaciones_bienes`, `uso_cfdi`, `usuarios`, `vehiculos`.

<details><summary>CreateFacturasDto: 5 campos</summary>

Usado por `POST /api/facturas`. Definido en [facturas/dto/create-facturas.dto.ts:3](../../backend/src/facturas/dto/create-facturas.dto.ts#L3).

| Campo | Tipo | Validaciones |
|---|---|---|
| `metodoPagoF` | string | obligatorio, valores permitidos: `['PUE', 'PPD']` |
| `idFormaPagoF` | number | obligatorio |
| `idClaveProductoF` | number | opcional |
| `idUsoCfdiF` | number | obligatorio |
| `idFactura` | number | obligatorio |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "metodoPagoF": "PPD",
  "idFormaPagoF": 1,
  "idClaveProductoF": 1,
  "idUsoCfdiF": 1,
  "idFactura": 1
}
```

</details>

<details><summary>InicioFacturasSegurosDto: 6 campos</summary>

Usado por `POST /api/facturas/seguros`. Definido en [facturas/dto/inicio-factura-seguros.dto.ts:3](../../backend/src/facturas/dto/inicio-factura-seguros.dto.ts#L3).

| Campo | Tipo | Validaciones |
|---|---|---|
| `metodoPagoF` | string | obligatorio |
| `idFormaPagoF` | number | obligatorio |
| `idClaveProductoF` | number | obligatorio |
| `idUsoCfdiF` | number | obligatorio |
| `idSeguroF` | number | obligatorio |
| `idClienteF` | number | obligatorio |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "metodoPagoF": "PPD",
  "idFormaPagoF": 1,
  "idClaveProductoF": 1,
  "idUsoCfdiF": 1,
  "idSeguroF": 1,
  "idClienteF": 1
}
```

</details>

<details><summary>SolicitudLibreDto: 3 campos</summary>

Usado por `POST /api/facturas/solicitud-libre`, `PATCH /api/facturas/solicitud-libre/:id`. Definido en [facturas/dto/solicitud-libre.dto.ts:40](../../backend/src/facturas/dto/solicitud-libre.dto.ts#L40).

| Campo | Tipo | Validaciones |
|---|---|---|
| `idClienteF` | number | convierte tipo, entero |
| `mensajePdfF` | string | opcional, texto, máx. 1000 |
| `conceptos` | ConceptoFacturaDto[] | arreglo, mín. 1 elementos, máx. 50 elementos, valida cada elemento, convierte tipo |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "idClienteF": 1,
  "mensajePdfF": "TEXTO",
  "conceptos": [
    {
      "idClaveProductoF": 1,
      "descripcion": "TEXTO",
      "cantidad": 1,
      "valorUnitario": 100,
      "tasaIva": "0.16",
      "tasaRetIva": 0,
      "tasaRetIsr": 0
    }
  ]
}
```

</details>

<details><summary>CancelFacturaDto: 2 campos</summary>

Usado por `POST /api/facturas/cancelar`. Definido en [facturas/dto/cancel-factura.dto.ts:3](../../backend/src/facturas/dto/cancel-factura.dto.ts#L3).

| Campo | Tipo | Validaciones |
|---|---|---|
| `idMotivoCancelacion` | number | número |
| `idFactura` | number | número |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "idMotivoCancelacion": 1,
  "idFactura": 1
}
```

</details>

<details><summary>FacturaAbonoDto: 2 campos (en `/api/facturas/complemento-pago` llega como arreglo y no se valida: VAL-02)</summary>

Usado por `POST /api/facturas/complemento-pago`. Definido en [facturas/dto/factura-abono.dto.ts:3](../../backend/src/facturas/dto/factura-abono.dto.ts#L3).

| Campo | Tipo | Validaciones |
|---|---|---|
| `idFactura` | number | entero |
| `abonoNew` | number | número |

Ejemplo con la forma del DTO y valores ficticios:

```json
[
  {
    "idFactura": 1,
    "abonoNew": 100
  }
]
```

</details>

### Forma pago

Controlador: [forma-pago/forma-pago.controller.ts](../../backend/src/forma-pago/forma-pago.controller.ts). Servicio: [forma-pago/forma-pago.service.ts](../../backend/src/forma-pago/forma-pago.service.ts).

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `GET /api/forma-pago` | [12](../../backend/src/forma-pago/forma-pago.controller.ts#L12) | Sesión | — | 200 · Arreglo de filas de `forma_pago` | Sí |

**Tablas que usa el módulo:** `forma_pago`.

### Health

Controlador: [salud/salud.controller.ts](../../backend/src/salud/salud.controller.ts). Servicio: .

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `GET /api/health` | [16](../../backend/src/salud/salud.controller.ts#L16) | **Público** | — | 200 · Arreglo de filas de `health` | **No** |

**Tablas que usa el módulo:** .

### Inicio (imágenes y PDF)

Controlador: [home/home.controller.ts](../../backend/src/home/home.controller.ts). Servicio: [home/home.service.ts](../../backend/src/home/home.service.ts).

`multipart/form-data` con `fileImagen` o `filePdf`, máximo 5 MB. Los archivos quedan públicos en `/api/uploads`. Ver SEG-11.

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `POST /api/home/img` | [17](../../backend/src/home/home.controller.ts#L17) | Sesión de personal (perfil 3 rechazado) | archivo multipart; cuerpo `CreateHomeImgDto` | 201 · Fila de `bitacora` del movimiento | Sí |
| `POST /api/home/pdf` | [41](../../backend/src/home/home.controller.ts#L41) | Sesión de personal (perfil 3 rechazado) | archivo multipart; cuerpo `CreateHomePdfDto` | 201 · Fila de `bitacora` del movimiento | Sí |
| `GET /api/home/img` | [64](../../backend/src/home/home.controller.ts#L64) | Sesión | — | 200 · Imágenes con su ruta relativa | Sí |
| `GET /api/home/pdf` | [69](../../backend/src/home/home.controller.ts#L69) | Sesión | — | 200 · PDF con su ruta relativa | Sí |
| `DELETE /api/home/img/:id` | [75](../../backend/src/home/home.controller.ts#L75) | Sesión de personal (perfil 3 rechazado) | ruta `id` (number) | 200 · Fila de `bitacora` del movimiento | Sí |
| `DELETE /api/home/pdf/:id` | [82](../../backend/src/home/home.controller.ts#L82) | Sesión de personal (perfil 3 rechazado) | ruta `id` (number) | 200 · Fila de `bitacora` del movimiento | Sí |

**Errores propios del servicio**

| Endpoint | Códigos y mensajes |
|---|---|
| `POST /img` | **503** Error al registrar la imagen |
| `POST /pdf` | **503** Error al registrar el PDF |
| `DELETE /img/:id` | **404** La imagen no existe; **503** Error al eliminar la imagen |
| `DELETE /pdf/:id` | **404** El PDF no existe; **503** Error al eliminar el PDF |

**Tablas que usa el módulo:** `home_imagen`, `home_pdf`.

<details><summary>CreateHomeImgDto: 1 campos</summary>

Usado por `POST /api/home/img`. Definido en [home/dto/create-home.dto.ts:5](../../backend/src/home/dto/create-home.dto.ts#L5).

| Campo | Tipo | Validaciones |
|---|---|---|
| `nomImagen` | string | obligatorio, texto, mín. 1, máx. 50 |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "nomImagen": "TEXTO"
}
```

</details>

<details><summary>CreateHomePdfDto: 1 campos</summary>

Usado por `POST /api/home/pdf`. Definido en [home/dto/create-home.dto.ts:14](../../backend/src/home/dto/create-home.dto.ts#L14).

| Campo | Tipo | Validaciones |
|---|---|---|
| `nomPdf` | string | obligatorio, texto, mín. 1, máx. 50 |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "nomPdf": "TEXTO"
}
```

</details>

### Linea transporte

Controlador: [linea-transporte/linea-transporte.controller.ts](../../backend/src/linea-transporte/linea-transporte.controller.ts). Servicio: [linea-transporte/linea-transporte.service.ts](../../backend/src/linea-transporte/linea-transporte.service.ts).

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `POST /api/linea-transporte` | [14](../../backend/src/linea-transporte/linea-transporte.controller.ts#L14) | Sesión de personal (perfil 3 rechazado) | cuerpo `CreateLineaTransporteDto` | 201 · Fila de `bitacora` del movimiento | Sí |
| `GET /api/linea-transporte` | [20](../../backend/src/linea-transporte/linea-transporte.controller.ts#L20) | Sesión | — | 200 · Arreglo de filas de `linea_transporte` | Sí |
| `PATCH /api/linea-transporte/:id` | [26](../../backend/src/linea-transporte/linea-transporte.controller.ts#L26) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero); cuerpo `UpdateLineaTransporteDto` | 200 · Fila de `bitacora` del movimiento | Sí |
| `DELETE /api/linea-transporte/:id` | [33](../../backend/src/linea-transporte/linea-transporte.controller.ts#L33) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero) | 200 · Fila de `bitacora` del movimiento | Sí |

**Errores propios del servicio**

| Endpoint | Códigos y mensajes |
|---|---|
| `POST /` | **503** Error al registrar la linea de transporte |
| `PATCH /:id` | **404** La linea de transporte no existe; **503** Error al actualizar la linea de transporte |
| `DELETE /:id` | **404** La linea de transporte no existe; **503** Error al eliminar la linea de transporte |

**Tablas que usa el módulo:** `linea_transporte`.

<details><summary>CreateLineaTransporteDto: 1 campos</summary>

Usado por `POST /api/linea-transporte`. Definido en [linea-transporte/dto/create-linea-transporte.dto.ts:3](../../backend/src/linea-transporte/dto/create-linea-transporte.dto.ts#L3).

| Campo | Tipo | Validaciones |
|---|---|---|
| `nomLineaTransporte` | string | obligatorio, texto, mín. 1, máx. 50 |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "nomLineaTransporte": "TEXTO"
}
```

</details>

<details><summary>UpdateLineaTransporteDto: 1 campos</summary>

Usado por `PATCH /api/linea-transporte/:id`. Definido en [linea-transporte/dto/update-linea-transporte.dto.ts:3](../../backend/src/linea-transporte/dto/update-linea-transporte.dto.ts#L3).

| Campo | Tipo | Validaciones |
|---|---|---|
| `nomLineaTransporte` | string | obligatorio, texto, mín. 1, máx. 50 |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "nomLineaTransporte": "TEXTO"
}
```

</details>

### Monedas

Controlador: [monedas/monedas.controller.ts](../../backend/src/monedas/monedas.controller.ts). Servicio: [monedas/monedas.service.ts](../../backend/src/monedas/monedas.service.ts).

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `GET /api/monedas` | [12](../../backend/src/monedas/monedas.controller.ts#L12) | Sesión | — | 200 · Arreglo de filas de `monedas` | Sí |

**Tablas que usa el módulo:** `monedas`.

### Motivo cancelacion

Controlador: [motivo-cancelacion/motivo-cancelacion.controller.ts](../../backend/src/motivo-cancelacion/motivo-cancelacion.controller.ts). Servicio: [motivo-cancelacion/motivo-cancelacion.service.ts](../../backend/src/motivo-cancelacion/motivo-cancelacion.service.ts).

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `GET /api/motivo-cancelacion` | [12](../../backend/src/motivo-cancelacion/motivo-cancelacion.controller.ts#L12) | Sesión | — | 200 · Arreglo de filas de `motivo_cancelacion` | Sí |

**Tablas que usa el módulo:** `motivo_cancelacion`.

### Paises

Controlador: [paises/paises.controller.ts](../../backend/src/paises/paises.controller.ts). Servicio: [paises/paises.service.ts](../../backend/src/paises/paises.service.ts).

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `GET /api/paises` | [12](../../backend/src/paises/paises.controller.ts#L12) | Sesión | — | 200 · Arreglo de filas de `paises` | Sí |

**Tablas que usa el módulo:** `paises`.

### Perfiles

Controlador: [perfiles/perfiles.controller.ts](../../backend/src/perfiles/perfiles.controller.ts). Servicio: [perfiles/perfiles.service.ts](../../backend/src/perfiles/perfiles.service.ts).

Los perfiles 1, 2 y 3 no se pueden eliminar ni renombrar.

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `GET /api/perfiles` | [15](../../backend/src/perfiles/perfiles.controller.ts#L15) | Sesión (sin permiso específico) | — | 200 · Arreglo de filas de `perfiles` | Sí |
| `GET /api/perfiles/modulos` | [21](../../backend/src/perfiles/perfiles.controller.ts#L21) | Sesión + permiso `/configuracion/roles` | — | 200 · `[{ clave, nombre, grupo }]` | Sí |
| `POST /api/perfiles` | [27](../../backend/src/perfiles/perfiles.controller.ts#L27) | Sesión + permiso `/configuracion/roles` | cuerpo `CreatePerfilesDto` | 201 · Fila de `bitacora` del movimiento | Sí |
| `PATCH /api/perfiles/:id` | [34](../../backend/src/perfiles/perfiles.controller.ts#L34) | Sesión + permiso `/configuracion/roles` | ruta `id` (entero); cuerpo `UpdatePerfilesDto` | 200 · Fila de `bitacora` del movimiento | Sí |
| `DELETE /api/perfiles/:id` | [41](../../backend/src/perfiles/perfiles.controller.ts#L41) | Sesión + permiso `/configuracion/roles` | ruta `id` (entero) | 200 · Fila de `bitacora` del movimiento | Sí |

**Errores propios del servicio**

| Endpoint | Códigos y mensajes |
|---|---|
| `POST /` | **409** Ya existe un perfil con ese nombre |
| `PATCH /:id` | **403** No se puede renombrar un perfil del sistema · El perfil ADMINISTRADOR siempre tiene acceso total, no se pueden modificar sus permisos; **404** El perfil no existe; **409** Ya existe un perfil con ese nombre |
| `DELETE /:id` | **403** No se puede eliminar un perfil del sistema; **404** El perfil no existe; **409** No se puede eliminar el perfil porque tiene … usuario(s) asignado(s) |

**Tablas que usa el módulo:** `perfiles`, `usuarios`.

<details><summary>CreatePerfilesDto: 3 campos</summary>

Usado por `POST /api/perfiles`. Definido en [perfiles/dto/create-perfiles.dto.ts:5](../../backend/src/perfiles/dto/create-perfiles.dto.ts#L5).

| Campo | Tipo | Validaciones |
|---|---|---|
| `nomPerfil` | string | obligatorio, texto, mín. 1, máx. 50, normaliza texto |
| `descripcionPerfil` | string | opcional, texto, máx. 150, normaliza texto |
| `permisosPerfil` | string[] | arreglo, sin repetidos, valores permitidos: `CLAVES_MODULOS` |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "nomPerfil": "TEXTO",
  "descripcionPerfil": "TEXTO",
  "permisosPerfil": [
    "/seguros",
    "/facturas"
  ]
}
```

</details>

<details><summary>UpdatePerfilesDto: 3 campos</summary>

Usado por `PATCH /api/perfiles/:id`. Definido en [perfiles/dto/update-perfiles.dto.ts:4](../../backend/src/perfiles/dto/update-perfiles.dto.ts#L4).

| Campo | Tipo | Validaciones |
|---|---|---|
| `nomPerfil` | string | opcional, obligatorio, texto, mín. 1, máx. 50, normaliza texto |
| `descripcionPerfil` | string | opcional, texto, máx. 150, normaliza texto |
| `permisosPerfil` | string[] | opcional, arreglo, sin repetidos, valores permitidos: `CLAVES_MODULOS` |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "nomPerfil": "TEXTO",
  "descripcionPerfil": "TEXTO",
  "permisosPerfil": [
    "/seguros",
    "/facturas"
  ]
}
```

</details>

### Puerto aeropuerto

Controlador: [puerto-aeropuerto/puerto-aeropuerto.controller.ts](../../backend/src/puerto-aeropuerto/puerto-aeropuerto.controller.ts). Servicio: [puerto-aeropuerto/puerto-aeropuerto.service.ts](../../backend/src/puerto-aeropuerto/puerto-aeropuerto.service.ts).

`:id` es el tipo de transporte. Sin paginación: más de 10 mil filas en total.

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `GET /api/puerto-aeropuerto/:id` | [12](../../backend/src/puerto-aeropuerto/puerto-aeropuerto.controller.ts#L12) | Sesión | ruta `id` (entero) | 200 · Arreglo de filas de `puerto_aeropuerto` | Sí |

**Tablas que usa el módulo:** `puerto_aeropuerto`.

### Regimen fiscal

Controlador: [regimen-fiscal/regimen-fiscal.controller.ts](../../backend/src/regimen-fiscal/regimen-fiscal.controller.ts). Servicio: [regimen-fiscal/regimen-fiscal.service.ts](../../backend/src/regimen-fiscal/regimen-fiscal.service.ts).

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `GET /api/regimen-fiscal` | [12](../../backend/src/regimen-fiscal/regimen-fiscal.controller.ts#L12) | Sesión | — | 200 · Arreglo de filas de `regimen_fiscal` | Sí |

**Tablas que usa el módulo:** `regimen_fiscal`.

### Reportes

Controlador: [reportes/reportes.controller.ts](../../backend/src/reportes/reportes.controller.ts). Servicio: [reportes/reportes.service.ts](../../backend/src/reportes/reportes.service.ts), [reportes/comisiones.service.ts](../../backend/src/reportes/comisiones.service.ts).

Es el módulo con mejor contrato: permisos por ruta, DTO completos, respuestas con tipo y cálculos en el servidor.

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `GET /api/reportes/cuentas-cobrar` | [24](../../backend/src/reportes/reportes.controller.ts#L24) | Sesión + permiso `/reportes/rep-cuentas-cobrar` | — | 200 · `[{ idCliente, nomCliente, rfcC, correoC, nomClienteBase, facturasPendientes, facturasVencidas, montoPendiente }]` | Sí |
| `GET /api/reportes/cuentas-cobrar/:idCliente/facturas` | [30](../../backend/src/reportes/reportes.controller.ts#L30) | Sesión + permiso `/reportes/rep-cuentas-cobrar` | ruta `idCliente` (entero) | 200 · `[{ idFactura, fechaFactura, serieLocalF, folioLocalF, metodoPagoF, totalF, abonadoF, restaF, fechaVencimiento, diasParaVencer }]` | Sí |
| `POST /api/reportes/cuentas-cobrar/:idCliente/enviar` | [37](../../backend/src/reportes/reportes.controller.ts#L37) | Sesión + permiso `/reportes/rep-cuentas-cobrar` | ruta `idCliente` (entero); cuerpo `EnviarEstadoCuentaDto` | 200 · `{ destinatarios }` | Sí |
| `GET /api/reportes/clientes-facturas` | [46](../../backend/src/reportes/reportes.controller.ts#L46) | Sesión + permiso `/reportes/rep-clientes-facturas` | consulta `ReporteClientesDto` | 200 · `[{ idCliente, nomCliente, rfcC, cantidadFacturas, montoFacturado }]` | Sí |
| `GET /api/reportes/facturacion-anual` | [52](../../backend/src/reportes/reportes.controller.ts#L52) | Sesión + permiso `/reportes/rep-facturacion-anual` | consulta `ReporteAnualDto` | 200 · `{ anio, meses, anios }` | Sí |
| `GET /api/reportes/comisiones-pagar/beneficiarios` | [58](../../backend/src/reportes/reportes.controller.ts#L58) | Sesión + permiso `/reportes/rep-comisiones-pagar` | — | 200 · `[{ tipo, id, nombre }]` | Sí |
| `POST /api/reportes/comisiones-pagar` | [65](../../backend/src/reportes/reportes.controller.ts#L65) | Sesión + permiso `/reportes/rep-comisiones-pagar` | cuerpo `ReporteComisionesDto` | 200 · `{ resumen, solicitudes, beneficiarios }` | Sí |
| `POST /api/reportes/comisiones-pagar/procesar` | [72](../../backend/src/reportes/reportes.controller.ts#L72) | Sesión + permiso `/reportes/rep-comisiones-pagar` | cuerpo `ProcesarComisionesDto` | 200 · `{ totalRegistros, totalComisiones }` | Sí |
| `GET /api/reportes/comisiones-pagadas/beneficiarios` | [78](../../backend/src/reportes/reportes.controller.ts#L78) | Sesión + permiso `/reportes/rep-comisiones-pagadas` | — | 200 · `[{ tipo, id, nombre }]` | Sí |
| `POST /api/reportes/comisiones-pagadas` | [85](../../backend/src/reportes/reportes.controller.ts#L85) | Sesión + permiso `/reportes/rep-comisiones-pagadas` | cuerpo `ReporteComisionesDto` | 200 · `{ resumen, pagos }` | Sí |

**Errores propios del servicio**

| Endpoint | Códigos y mensajes |
|---|---|
| `POST /cuentas-cobrar/:idCliente/enviar` | **400** El cliente no tiene correo registrado, agrega al menos un correo; **404** El cliente no existe; **409** El cliente no tiene facturas pendientes de pago; **500** Error enviando correo |
| `GET /facturacion-anual` | **400** No se puede consultar un año que aún no comienza |
| `POST /comisiones-pagar` | **404** No se encontró la configuración de la empresa |
| `POST /comisiones-pagar/procesar` | **404** No se encontró la configuración de la empresa; **409** Las comisiones cambiaron desde que se calculó el reporte. Vuelve a calcular antes de procesar. · Algunas de estas comisiones ya se procesaron. Vuelve a calcular el reporte. |

**Tablas que usa el módulo:** `cliente_base`, `clientes`, `comision_pagada`, `comisionista_cliente`, `comisionistas`, `distribuidor_cliente`, `distribuidores`, `empresa`, `facturas`, `seguros`, `usuarios`.

<details><summary>EnviarEstadoCuentaDto: 1 campos</summary>

Usado por `POST /api/reportes/cuentas-cobrar/:idCliente/enviar`. Definido en [reportes/dto/reportes.dto.ts:34](../../backend/src/reportes/dto/reportes.dto.ts#L34).

| Campo | Tipo | Validaciones |
|---|---|---|
| `correosAdicionales` | string[] | arreglo, máx. 20 elementos, correo, normaliza texto |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "correosAdicionales": "contacto@ejemplo.com"
}
```

</details>

<details><summary>ReporteClientesDto: 3 campos</summary>

Usado por `GET /api/reportes/clientes-facturas`. Definido en [reportes/dto/reportes.dto.ts:10](../../backend/src/reportes/dto/reportes.dto.ts#L10).

| Campo | Tipo | Validaciones |
|---|---|---|
| `fechaDesde` | string | opcional, formato definido |
| `fechaHasta` | string | opcional, formato definido |
| `estatus` | EstatusReporteClientes | opcional, valores permitidos: `ESTATUS_REPORTE_CLIENTES` |

Ejemplo con la forma del DTO y valores ficticios:

```
/api/reportes/clientes-facturas?fechaDesde=2026-12-11&fechaHasta=2026-12-11&estatus=TEXTO
```

</details>

<details><summary>ReporteAnualDto: 1 campos</summary>

Usado por `GET /api/reportes/facturacion-anual`. Definido en [reportes/dto/reportes.dto.ts:25](../../backend/src/reportes/dto/reportes.dto.ts#L25).

| Campo | Tipo | Validaciones |
|---|---|---|
| `anio` | number | convierte tipo, entero, mín. 2000, máx. 2100 |

Ejemplo con la forma del DTO y valores ficticios:

```
/api/reportes/facturacion-anual?anio=2026
```

</details>

<details><summary>ReporteComisionesDto: 4 campos</summary>

Usado por `POST /api/reportes/comisiones-pagar`, `POST /api/reportes/comisiones-pagadas`. Definido en [reportes/dto/reportes.dto.ts:43](../../backend/src/reportes/dto/reportes.dto.ts#L43).

| Campo | Tipo | Validaciones |
|---|---|---|
| `fechaDesde` | string | formato definido |
| `fechaHasta` | string | formato definido |
| `idsDistribuidores` | number[] | arreglo, máx. 1000 elementos, entero |
| `idsComisionistas` | number[] | arreglo, máx. 1000 elementos, entero |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "fechaDesde": "2026-12-11",
  "fechaHasta": "2026-12-11",
  "idsDistribuidores": [
    1
  ],
  "idsComisionistas": [
    1
  ]
}
```

</details>

<details><summary>ProcesarComisionesDto: 6 campos</summary>

Usado por `POST /api/reportes/comisiones-pagar/procesar`. Definido en [reportes/dto/reportes.dto.ts:63](../../backend/src/reportes/dto/reportes.dto.ts#L63).

| Campo | Tipo | Validaciones |
|---|---|---|
| `fechaDesde` | string | formato definido |
| `fechaHasta` | string | formato definido |
| `idsDistribuidores` | number[] | arreglo, máx. 1000 elementos, entero |
| `idsComisionistas` | number[] | arreglo, máx. 1000 elementos, entero |
| `totalRegistros` | number | entero, mín. 1 |
| `totalComisiones` | number | número |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "fechaDesde": "2026-12-11",
  "fechaHasta": "2026-12-11",
  "idsDistribuidores": [
    1
  ],
  "idsComisionistas": [
    1
  ],
  "totalRegistros": 100,
  "totalComisiones": 100
}
```

</details>

### Seguros

Controlador: [seguros/seguros.controller.ts](../../backend/src/seguros/seguros.controller.ts). Servicio: [seguros/seguros.service.ts](../../backend/src/seguros/seguros.service.ts).

Crea, actualiza y certifica en Safelink. `save-calculos` recibe solo lo capturado y calcula los importes; `PATCH /:id` responde 409 desde estatus 2. Ver BD-02, BD-07, VAL-01, VAL-02, ERR-03, ERR-04 y ERR-05.

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `GET /api/seguros/listado` | [43](../../backend/src/seguros/seguros.controller.ts#L43) | Sesión (**sin validar propiedad**) | consulta `ConsultaSegurosDto` | 200 · Arreglo de filas de `cliente_base` | **No** |
| `GET /api/seguros` | [49](../../backend/src/seguros/seguros.controller.ts#L49) | Sesión de personal (perfil 3 rechazado) | — | 200 · Arreglo de seguro completo: las columnas de `seguros` más los nombres de sus catálogos (ver 13, sección Seguro) | Sí |
| `GET /api/seguros/:id` | [56](../../backend/src/seguros/seguros.controller.ts#L56) | Sesión (usa el usuario del token; ignora el id) | ruta `id` (entero) | 200 · Arreglo de seguro completo: las columnas de `seguros` más los nombres de sus catálogos (ver 13, sección Seguro) | Sí |
| `GET /api/seguros/detalles/:id` | [62](../../backend/src/seguros/seguros.controller.ts#L62) | Sesión + datos de su cliente (perfil 3) | ruta `id` (entero) | 200 · Un seguro completo: las columnas de `seguros` más los nombres de sus catálogos (ver 13, sección Seguro) | Sí |
| `GET /api/seguros/verify-guia-existe/:numGuia/:idSeguro` | [67](../../backend/src/seguros/seguros.controller.ts#L67) | Sesión (**sin validar propiedad**) | ruta `numGuia` (string); ruta `idSeguro` (entero) | 200 · `false` o `{ "fechaAlta": "…" }` | Sí |
| `GET /api/seguros/verify-contenedor-existe/:numContenedor/:idSeguro` | [72](../../backend/src/seguros/seguros.controller.ts#L72) | Sesión (**sin validar propiedad**) | ruta `numContenedor` (string); ruta `idSeguro` (entero) | 200 · `false` o `{ "fechaAlta": "…" }` | Sí |
| `GET /api/seguros/excel/:id` | [78](../../backend/src/seguros/seguros.controller.ts#L78) | Sesión + datos de su cliente (perfil 3) | ruta `id` (entero) | 200 · Archivo XLSX | Sí |
| `PATCH /api/seguros/fijar/:id` | [105](../../backend/src/seguros/seguros.controller.ts#L105) | Sesión + datos de su cliente (perfil 3) | ruta `id` (entero) | 200 · Fila de `bitacora` del movimiento | Sí |
| `GET /api/seguros/fijar/:id` | [111](../../backend/src/seguros/seguros.controller.ts#L111) | Sesión + datos de su cliente (perfil 3) | ruta `id` (entero) | 200 · `true` o `false`: nuevo valor | **No** |
| `PATCH /api/seguros/monitoreo-satelital/:id` | [117](../../backend/src/seguros/seguros.controller.ts#L117) | Sesión + datos de su cliente (perfil 3) | ruta `id` (entero) | 200 · Fila de `bitacora` del movimiento | Sí |
| `GET /api/seguros/monitoreo-satelital/:id` | [123](../../backend/src/seguros/seguros.controller.ts#L123) | Sesión + datos de su cliente (perfil 3); perfil 3 rechazado | ruta `id` (entero) | 200 · `true` o `false`: nuevo valor | **No** |
| `POST /api/seguros/send-safelink/:id` | [133](../../backend/src/seguros/seguros.controller.ts#L133) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero) | 200 · Fila de `bitacora` del movimiento | Sí |
| `GET /api/seguros/send-safelink/:id` | [140](../../backend/src/seguros/seguros.controller.ts#L140) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero) | 200 · `"ok"` | **No** |
| `GET /api/seguros/download-certificado-pdf/:id` | [147](../../backend/src/seguros/seguros.controller.ts#L147) | Sesión + datos de su cliente (perfil 3) | ruta `id` (entero) | 200 · Archivo PDF | Sí |
| `POST /api/seguros/carga` | [197](../../backend/src/seguros/seguros.controller.ts#L197) | Sesión + datos de su cliente (perfil 3) | cuerpo `CreateSegurosDto` | 201 · Un seguro completo: las columnas de `seguros` más los nombres de sus catálogos (ver 13, sección Seguro) | Sí |
| `POST /api/seguros/contenedor` | [209](../../backend/src/seguros/seguros.controller.ts#L209) | Sesión + datos de su cliente (perfil 3) | cuerpo `CreateSegurosDto[]` | 201 · `"ok"` | Sí |
| `POST /api/seguros/send-certificado-email` | [219](../../backend/src/seguros/seguros.controller.ts#L219) | Sesión + datos de su cliente (perfil 3) | cuerpo `EnviarCertificadoDto` | 201 · Resultado del envío | Sí |
| `PATCH /api/seguros/:id` | [246](../../backend/src/seguros/seguros.controller.ts#L246) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero); cuerpo `UpdateSegurosDto` | 200 · Un seguro completo: las columnas de `seguros` más los nombres de sus catálogos (ver 13, sección Seguro) | Sí |
| `PATCH /api/seguros/datos-complementarios/:id` | [254](../../backend/src/seguros/seguros.controller.ts#L254) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero); cuerpo `UpdateDatosComplementariosDto` | 200 · Fila de `bitacora` del movimiento | Sí |
| `PATCH /api/seguros/certificar/:id` | [261](../../backend/src/seguros/seguros.controller.ts#L261) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero); cuerpo `UpdateSegurosDto` | 200 · `"ok"` | Sí |
| `PATCH /api/seguros/save-calculos/:id` | [268](../../backend/src/seguros/seguros.controller.ts#L268) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero); cuerpo `SaveCalculoDto` | 200 · `"ok"` | Sí |
| `DELETE /api/seguros/:id` | [275](../../backend/src/seguros/seguros.controller.ts#L275) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero) | 200 · `"ok"` | Sí |

**Errores propios del servicio**

| Endpoint | Códigos y mensajes |
|---|---|
| `PATCH /fijar/:id` | **404** El seguro no existe |
| `GET /fijar/:id` | **404** El seguro no existe |
| `PATCH /monitoreo-satelital/:id` | **403** No tienes permiso para modificar el monitoreo satelital; **404** El seguro no existe; **409** El monitoreo satelital solo aplica para seguros de carga · Solo se puede modificar el monitoreo satelital en seguros certificados sin calcular |
| `GET /monitoreo-satelital/:id` | **403** No tienes permiso para modificar el monitoreo satelital; **404** El seguro no existe; **409** El monitoreo satelital solo aplica para seguros de carga · Solo se puede modificar el monitoreo satelital en seguros certificados sin calcular |
| `POST /send-safelink/:id` | **404** Usuario no encontrado · El seguro no existe · Beneficiario no encontrado · El usuario no tiene una contraseña definida para Safelink; **409** La solicitud ya se envió a Safelink; **502** Error (Obtenemos datos de safelink): … · Error (la obtención del token de SafeLink): … · Error (Obtenemos el findAtributoContenedor): … · Error (Obtenemos los datos de findAtributoCarga): … |
| `GET /send-safelink/:id` | **404** Usuario no encontrado · El seguro no existe · Beneficiario no encontrado · El usuario no tiene una contraseña definida para Safelink; **409** La solicitud ya se envió a Safelink; **502** Error (Obtenemos datos de safelink): … · Error (la obtención del token de SafeLink): … · Error (Obtenemos el findAtributoContenedor): … · Error (Obtenemos los datos de findAtributoCarga): … |
| `GET /download-certificado-pdf/:id` | **404** El seguro no existe · Usuario no encontrado · El usuario no tiene una contraseña definida para Safelink; **502** Error (Obtenemos datos de safelink): … · Error (la obtención del token de SafeLink): … |
| `POST /carga` | **400** No se recibió ningún seguro; **404** Usuario no encontrado · Asegurado no encontrado · Cliente no encontrado · Empresa no encontrada · Beneficiario no encontrado · El usuario no tiene una contraseña definida para Safelink; **502** Error (Obtenemos el tipo de cambio de safelink): … · Error (Obtenemos datos de safelink): … · Error (la obtención del token de SafeLink): … · Error (Obtenemos los datos de findAtributoCarga): … · Error (Obtenemos las condiciones de las polizas): … · Error (Obtenemos el findAtributoContenedor): …; **503** Error al registrar el seguro |
| `POST /contenedor` | **400** No se recibió ningún seguro; **404** Usuario no encontrado · Asegurado no encontrado · Cliente no encontrado · Empresa no encontrada · Beneficiario no encontrado · El usuario no tiene una contraseña definida para Safelink; **502** Error (Obtenemos el tipo de cambio de safelink): … · Error (Obtenemos datos de safelink): … · Error (la obtención del token de SafeLink): … · Error (Obtenemos el findAtributoContenedor): … · Error (Obtenemos las condiciones de las polizas): …; **503** Error al registrar el seguro |
| `POST /send-certificado-email` | **404** Usuario no encontrado · El usuario no tiene una contraseña definida para Safelink; **500** No se pudieron obtener los términos y condiciones del seguro; **502** Error (Obtenemos datos de safelink): … · Error (la obtención del token de SafeLink): … |
| `PATCH /:id` | **400** No se recibió ningún seguro; **404** Empresa no encontrada · Usuario no encontrado · Beneficiario no encontrado · El seguro no existe · El usuario no tiene una contraseña definida para Safelink; **409** El seguro ya está certificado y no se puede editar; **502** Error (Obtenemos datos de safelink): … · Error (la obtención del token de SafeLink): … · Error (Obtenemos el findAtributoContenedor): … · Error (Obtenemos las condiciones de las polizas): … · Error (Obtenemos los datos de findAtributoCarga): …; **503** Error al registrar |
| `PATCH /datos-complementarios/:id` | **400** Este tipo de seguro no tiene los campos: … · No hay datos para actualizar; **404** El seguro no existe |
| `PATCH /certificar/:id` | **404** Usuario no encontrado · El seguro no existe · Beneficiario no encontrado · El usuario no tiene una contraseña definida para Safelink; **409** Solo se puede certificar un borrador que aún no esté certificado; **502** Error (Certificar draft): … · Error (la obtención del token de SafeLink): … |
| `PATCH /save-calculos/:id` | **400** El costo del contenedor debe ser mayor a 0; **404** El seguro no existe · No se encontró la empresa o el cliente del seguro · La cotizacion no existe; **409** Solo se puede calcular un seguro certificado que no esté facturado · El importe cambió, actualiza la página y vuelve a ejecutar el cálculo · El seguro no tiene costo de mercancía · El costo del monitoreo satelital cambió, vuelve a ejecutar el cálculo |
| `DELETE /:id` | **404** El seguro no existe; **409** Solo se puede eliminar una solicitud que no se haya enviado a Safelink |

**Tablas que usa el módulo:** `asegurados`, `beneficiarios`, `buques`, `carreteras`, `cliente_base`, `clientes`, `comodities`, `contenedores`, `cotizaciones`, `distribuidor_cliente`, `distribuidores`, `domicilio_cliente`, `embarques`, `empaques`, `empresa`, `estados`, `facturas`, `forma_pago`, `linea_transporte`, `monedas`, `paises`, `puerto_aeropuerto`, `seguros`, `transportes`, `transportistas`, `traslados`, `ubicaciones_bienes`, `usuarios`, `vehiculos`.

<details><summary>CreateSegurosDto: 92 campos (en `/api/seguros/contenedor` llega como arreglo y no se valida: VAL-02)</summary>

Usado por `POST /api/seguros/carga`, `POST /api/seguros/contenedor`. Definido en [seguros/dto/create-seguros.dto.ts:3](../../backend/src/seguros/dto/create-seguros.dto.ts#L3).

| Campo | Tipo | Validaciones |
|---|---|---|
| `idProveedorSeg` | number | obligatorio, número, mayor a 0 |
| `idTipoSolicitudSeg` | number | obligatorio, número, mayor a 0 |
| `idClienteBaseSeg` | number | obligatorio, número |
| `idBeneficiarioSeg` | number | obligatorio, número, mayor a 0 |
| `nomBeneficiarioDosSeg` | string | opcional |
| `numGuiaSeg` | string | obligatorio, texto |
| `fechaCoberturaSeg` | string | opcional |
| `horaCoberturaSeg` | string | opcional |
| `fechaLlegadaSeg` | string | opcional |
| `idTransportistaSeg` | number | opcional |
| `idLineaTransporteSeg` | number | opcional |
| `idVehiculoSeg` | number | opcional |
| `placasSeg` | string | opcional |
| `marcaSeg` | string | opcional |
| `serieSeg` | string | opcional |
| `colorSeg` | string | opcional |
| `modeloSeg` | string | opcional |
| `motorSeg` | string | opcional |
| `nomChoferSeg` | string | opcional |
| `idTransporteSeg` | number | opcional |
| `idBuqueSeg` | number | opcional |
| `numViajeBuqueSeg` | string | opcional |
| `idEmbarqueSeg` | number | opcional |
| `isGpsSeg` | boolean | booleano |
| `isMalEstadoMercanciaSeg` | boolean | booleano |
| `isContinuidadTransitoSeg` | boolean | booleano |
| `idCarreteraSeg` | number | opcional |
| `idTrasladoSeg` | number | opcional |
| `idPaisOrigenSeg` | number | opcional |
| `idPaisOrigenCoberturaSeg` | number | opcional |
| `idEstadoOrigenCoberturaSeg` | number | opcional |
| `municipioOrigenCoberturaSeg` | string | opcional |
| `idPaisDestinoCoberturaSeg` | number | opcional |
| `idEstadoDestinoCoberturaSeg` | number | opcional |
| `municipioDestinoCoberturaSeg` | string | opcional |
| `isRedondoSeg` | boolean | booleano |
| `idPaisDestinoRedondoSeg` | number | opcional |
| `idEstadoDestinoRedondoSeg` | number | opcional |
| `municipioDestinoRedondoSeg` | string | opcional |
| `rutaViajeSeg` | string | opcional |
| `idUbicacionBienesSeg` | number | opcional |
| `idPuertoCargaSeg` | number | opcional |
| `idPuertoDescargaSeg` | number | opcional |
| `mercanciaSeg` | string | opcional |
| `idComoditySeg` | number | opcional |
| `isCargaSobredimensionadaSeg` | boolean | booleano |
| `idEmpaqueSeg` | number | opcional |
| `idMonedaSeg` | number | opcional |
| `costoMercanciaSeg` | number | opcional |
| `tipoCambioMxnSeg` | number | opcional |
| `costoMercanciaMxnSeg` | number | opcional |
| `incrementalSeg` | number | opcional |
| `isContenedorAseguradoSeg` | boolean | booleano |
| `isRemolqueFullSeg` | boolean | booleano |
| `idTipoContenedorUnoSeg` | number | opcional |
| `numContenedorUnoSeg` | string | opcional |
| `idTamanoContenedorUnoSeg` | number | opcional |
| `idSumaAseguradaContenedorUnoSeg` | number | opcional |
| `sumaAseguradaContenedorUnoSeg` | number | opcional |
| `idTipoContenedorDosSeg` | number | opcional |
| `numContenedorDosSeg` | string | opcional |
| `idTamanoContenedorDosSeg` | number | opcional |
| `idSumaAseguradaContenedorDosSeg` | number | opcional |
| `sumaAseguradaContenedorDosSeg` | number | opcional |
| `observacionSeg` | string | opcional |
| `idClienteSeg` | number | obligatorio, número, mayor a 0 |
| `idDomicilioClienteSeg` | number | obligatorio, número, mayor a 0 |
| `subtotalProveedorSeg` | number | opcional |
| `ivaTotalProveedorSeg` | number | opcional |
| `totalProveedorSeg` | number | opcional |
| `cuotaAsignadaClienteSeg` | number | opcional |
| `ivaAsignadoSeg` | number | opcional |
| `subtotalClienteSeg` | number | opcional |
| `ivaTotalClienteSeg` | number | opcional |
| `totalClienteSeg` | number | opcional |
| `idSeguroSafelinkSeg` | number | opcional |
| `numOperacionSafelinkSeg` | string | opcional |
| `numSeguridadSafelinkSeg` | string | opcional |
| `condicionObligatoriaSafelinkSeg` | string | opcional |
| `transporteBuqueSafelinkSeg` | string | opcional |
| `rutasProgramadasSafelinkSeg` | string | opcional |
| `caminosCuotaSafelinkSeg` | string | opcional |
| `sellosCandadosSafelinkSeg` | string | opcional |
| `telefonosCelularesSafelinkSeg` | string | opcional |
| `revisionExhaustivaSafelinkSeg` | string | opcional |
| `dimensionesCapacidadSafelinkSeg` | string | opcional |
| `estadiaSafelinkSeg` | string | opcional |
| `sistemasMonitoreoSafelinkSeg` | string | opcional |
| `monitoreoGpsSafelinkSeg` | string | opcional |
| `textoDefaultSafelinkSeg` | string | opcional |
| `idUsuarioSeg` | number | obligatorio, número |
| `idEstatusSeg` | number | obligatorio, número |

Ejemplo con la forma del DTO y valores ficticios:

```json
[
  {
    "idProveedorSeg": 1,
    "idTipoSolicitudSeg": 1,
    "idClienteBaseSeg": 1,
    "idBeneficiarioSeg": 1,
    "nomBeneficiarioDosSeg": "TEXTO",
    "numGuiaSeg": "TEXTO",
    "fechaCoberturaSeg": "2026-12-11",
    "horaCoberturaSeg": "10:00:00",
    "fechaLlegadaSeg": "2026-12-11",
    "idTransportistaSeg": 1,
    "idLineaTransporteSeg": 1,
    "idVehiculoSeg": 1,
    "placasSeg": "TEXTO",
    "marcaSeg": "TEXTO",
    "serieSeg": "TEXTO",
    "colorSeg": "TEXTO",
    "modeloSeg": "TEXTO",
    "motorSeg": "TEXTO",
    "nomChoferSeg": "TEXTO",
    "idTransporteSeg": 1,
    "idBuqueSeg": 1,
    "numViajeBuqueSeg": "TEXTO",
    "idEmbarqueSeg": 1,
    "isGpsSeg": false,
    "isMalEstadoMercanciaSeg": false,
    "isContinuidadTransitoSeg": false,
    "idCarreteraSeg": 1,
    "idTrasladoSeg": 1,
    "idPaisOrigenSeg": 1,
    "idPaisOrigenCoberturaSeg": 1,
    "idEstadoOrigenCoberturaSeg": 1,
    "municipioOrigenCoberturaSeg": "TEXTO",
    "idPaisDestinoCoberturaSeg": 1,
    "idEstadoDestinoCoberturaSeg": 1,
    "municipioDestinoCoberturaSeg": "TEXTO",
    "isRedondoSeg": false,
    "idPaisDestinoRedondoSeg": 1,
    "idEstadoDestinoRedondoSeg": 1,
    "municipioDestinoRedondoSeg": "TEXTO",
    "rutaViajeSeg": "TEXTO",
    "idUbicacionBienesSeg": 1,
    "idPuertoCargaSeg": 1,
    "idPuertoDescargaSeg": 1,
    "mercanciaSeg": "TEXTO",
    "idComoditySeg": 1,
    "isCargaSobredimensionadaSeg": false,
    "idEmpaqueSeg": 1,
    "idMonedaSeg": 1,
    "costoMercanciaSeg": 100,
    "tipoCambioMxnSeg": 1,
    "costoMercanciaMxnSeg": 100,
    "incrementalSeg": 1,
    "isContenedorAseguradoSeg": false,
    "isRemolqueFullSeg": false,
    "idTipoContenedorUnoSeg": 1,
    "numContenedorUnoSeg": "TEXTO",
    "idTamanoContenedorUnoSeg": 1,
    "idSumaAseguradaContenedorUnoSeg": 1,
    "sumaAseguradaContenedorUnoSeg": 1,
    "idTipoContenedorDosSeg": 1,
    "numContenedorDosSeg": "TEXTO",
    "idTamanoContenedorDosSeg": 1,
    "idSumaAseguradaContenedorDosSeg": 1,
    "sumaAseguradaContenedorDosSeg": 1,
    "observacionSeg": "TEXTO",
    "idClienteSeg": 1,
    "idDomicilioClienteSeg": 1,
    "subtotalProveedorSeg": 100,
    "ivaTotalProveedorSeg": 100,
    "totalProveedorSeg": 100,
    "cuotaAsignadaClienteSeg": 100,
    "ivaAsignadoSeg": 100,
    "subtotalClienteSeg": 100,
    "ivaTotalClienteSeg": 100,
    "totalClienteSeg": 100,
    "idSeguroSafelinkSeg": 1,
    "numOperacionSafelinkSeg": "TEXTO",
    "numSeguridadSafelinkSeg": "TEXTO",
    "condicionObligatoriaSafelinkSeg": "TEXTO",
    "transporteBuqueSafelinkSeg": "TEXTO",
    "rutasProgramadasSafelinkSeg": "TEXTO",
    "caminosCuotaSafelinkSeg": "TEXTO",
    "sellosCandadosSafelinkSeg": "TEXTO",
    "telefonosCelularesSafelinkSeg": "TEXTO",
    "revisionExhaustivaSafelinkSeg": "TEXTO",
    "dimensionesCapacidadSafelinkSeg": "TEXTO",
    "estadiaSafelinkSeg": "TEXTO",
    "sistemasMonitoreoSafelinkSeg": "TEXTO",
    "monitoreoGpsSafelinkSeg": "TEXTO",
    "textoDefaultSafelinkSeg": "TEXTO",
    "idUsuarioSeg": 1,
    "idEstatusSeg": 1
  }
]
```

</details>

<details><summary>EnviarCertificadoDto: 2 campos</summary>

Usado por `POST /api/seguros/send-certificado-email`. Definido en [seguros/dto/enviar-certificado.dto.ts:5](../../backend/src/seguros/dto/enviar-certificado.dto.ts#L5).

| Campo | Tipo | Validaciones |
|---|---|---|
| `idSeguro` | number | convierte tipo, entero |
| `emails` | string[] | arreglo, máx. 21 elementos, correo, normaliza texto |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "idSeguro": 1,
  "emails": [
    "contacto@ejemplo.com"
  ]
}
```

</details>

<details><summary>UpdateSegurosDto: 92 campos</summary>

Usado por `PATCH /api/seguros/:id`, `PATCH /api/seguros/certificar/:id`. Definido en [seguros/dto/update-seguros.dto.ts:3](../../backend/src/seguros/dto/update-seguros.dto.ts#L3).

| Campo | Tipo | Validaciones |
|---|---|---|
| `idProveedorSeg` | number | opcional |
| `idClienteBaseSeg` | number | obligatorio, número |
| `idBeneficiarioSeg` | number | obligatorio, número, mayor a 0 |
| `nomBeneficiarioDosSeg` | string | opcional |
| `numGuiaSeg` | string | obligatorio, texto |
| `fechaCoberturaSeg` | string | opcional |
| `horaCoberturaSeg` | string | opcional |
| `fechaLlegadaSeg` | string | opcional |
| `idTransportistaSeg` | number | opcional |
| `idLineaTransporteSeg` | number | opcional |
| `idVehiculoSeg` | number | opcional |
| `placasSeg` | string | opcional |
| `marcaSeg` | string | opcional |
| `serieSeg` | string | opcional |
| `colorSeg` | string | opcional |
| `modeloSeg` | string | opcional |
| `motorSeg` | string | opcional |
| `nomChoferSeg` | string | opcional |
| `idTransporteSeg` | number | opcional |
| `idBuqueSeg` | number | opcional |
| `numViajeBuqueSeg` | string | opcional |
| `idEmbarqueSeg` | number | opcional |
| `isGpsSeg` | boolean | booleano |
| `isMalEstadoMercanciaSeg` | boolean | booleano |
| `isContinuidadTransitoSeg` | boolean | booleano |
| `idCarreteraSeg` | number | opcional |
| `idTrasladoSeg` | number | opcional |
| `idPaisOrigenSeg` | number | opcional |
| `idPaisOrigenCoberturaSeg` | number | opcional |
| `idEstadoOrigenCoberturaSeg` | number | opcional |
| `municipioOrigenCoberturaSeg` | string | opcional |
| `idPaisDestinoCoberturaSeg` | number | opcional |
| `idEstadoDestinoCoberturaSeg` | number | opcional |
| `municipioDestinoCoberturaSeg` | string | opcional |
| `isRedondoSeg` | boolean | booleano |
| `idPaisDestinoRedondoSeg` | number | opcional |
| `idEstadoDestinoRedondoSeg` | number | opcional |
| `municipioDestinoRedondoSeg` | string | opcional |
| `rutaViajeSeg` | string | opcional |
| `idUbicacionBienesSeg` | number | opcional |
| `idPuertoCargaSeg` | number | opcional |
| `idPuertoDescargaSeg` | number | opcional |
| `mercanciaSeg` | string | opcional |
| `idComoditySeg` | number | opcional |
| `isCargaSobredimensionadaSeg` | boolean | booleano |
| `idEmpaqueSeg` | number | opcional |
| `idMonedaSeg` | number | opcional |
| `costoMercanciaSeg` | number | opcional |
| `tipoCambioMxnSeg` | number | opcional |
| `costoMercanciaMxnSeg` | number | opcional |
| `incrementalSeg` | number | opcional |
| `isContenedorAseguradoSeg` | boolean | booleano |
| `isRemolqueFullSeg` | boolean | booleano |
| `idTipoContenedorUnoSeg` | number | opcional |
| `numContenedorUnoSeg` | string | opcional |
| `idTamanoContenedorUnoSeg` | number | opcional |
| `idSumaAseguradaContenedorUnoSeg` | number | opcional |
| `sumaAseguradaContenedorUnoSeg` | number | opcional |
| `idTipoContenedorDosSeg` | number | opcional |
| `numContenedorDosSeg` | string | opcional |
| `idTamanoContenedorDosSeg` | number | opcional |
| `idSumaAseguradaContenedorDosSeg` | number | opcional |
| `sumaAseguradaContenedorDosSeg` | number | opcional |
| `observacionSeg` | string | opcional |
| `idClienteSeg` | number | obligatorio, número, mayor a 0 |
| `idDomicilioClienteSeg` | number | obligatorio, número, mayor a 0 |
| `subtotalProveedorSeg` | number | opcional |
| `ivaTotalProveedorSeg` | number | opcional |
| `totalProveedorSeg` | number | opcional |
| `cuotaAsignadaClienteSeg` | number | opcional |
| `ivaAsignadoSeg` | number | opcional |
| `subtotalClienteSeg` | number | opcional |
| `ivaTotalClienteSeg` | number | opcional |
| `totalClienteSeg` | number | opcional |
| `idSeguroSafelinkSeg` | number | opcional |
| `numOperacionSafelinkSeg` | string | opcional |
| `numSeguridadSafelinkSeg` | string | opcional |
| `condicionObligatoriaSafelinkSeg` | string | opcional |
| `transporteBuqueSafelinkSeg` | string | opcional |
| `rutasProgramadasSafelinkSeg` | string | opcional |
| `caminosCuotaSafelinkSeg` | string | opcional |
| `telefonosCelularesSafelinkSeg` | string | opcional |
| `sellosCandadosSafelinkSeg` | string | opcional |
| `revisionExhaustivaSafelinkSeg` | string | opcional |
| `dimensionesCapacidadSafelinkSeg` | string | opcional |
| `estadiaSafelinkSeg` | string | opcional |
| `sistemasMonitoreoSafelinkSeg` | string | opcional |
| `monitoreoGpsSafelinkSeg` | string | opcional |
| `textoDefaultSafelinkSeg` | string | opcional |
| `fechaCertificadoSeg` | string | opcional |
| `idCotizacionSeg` | number | opcional |
| `idFacturaSeg` | number | opcional |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "idProveedorSeg": 1,
  "idClienteBaseSeg": 1,
  "idBeneficiarioSeg": 1,
  "nomBeneficiarioDosSeg": "TEXTO",
  "numGuiaSeg": "TEXTO",
  "fechaCoberturaSeg": "2026-12-11",
  "horaCoberturaSeg": "10:00:00",
  "fechaLlegadaSeg": "2026-12-11",
  "idTransportistaSeg": 1,
  "idLineaTransporteSeg": 1,
  "idVehiculoSeg": 1,
  "placasSeg": "TEXTO",
  "marcaSeg": "TEXTO",
  "serieSeg": "TEXTO",
  "colorSeg": "TEXTO",
  "modeloSeg": "TEXTO",
  "motorSeg": "TEXTO",
  "nomChoferSeg": "TEXTO",
  "idTransporteSeg": 1,
  "idBuqueSeg": 1,
  "numViajeBuqueSeg": "TEXTO",
  "idEmbarqueSeg": 1,
  "isGpsSeg": false,
  "isMalEstadoMercanciaSeg": false,
  "isContinuidadTransitoSeg": false,
  "idCarreteraSeg": 1,
  "idTrasladoSeg": 1,
  "idPaisOrigenSeg": 1,
  "idPaisOrigenCoberturaSeg": 1,
  "idEstadoOrigenCoberturaSeg": 1,
  "municipioOrigenCoberturaSeg": "TEXTO",
  "idPaisDestinoCoberturaSeg": 1,
  "idEstadoDestinoCoberturaSeg": 1,
  "municipioDestinoCoberturaSeg": "TEXTO",
  "isRedondoSeg": false,
  "idPaisDestinoRedondoSeg": 1,
  "idEstadoDestinoRedondoSeg": 1,
  "municipioDestinoRedondoSeg": "TEXTO",
  "rutaViajeSeg": "TEXTO",
  "idUbicacionBienesSeg": 1,
  "idPuertoCargaSeg": 1,
  "idPuertoDescargaSeg": 1,
  "mercanciaSeg": "TEXTO",
  "idComoditySeg": 1,
  "isCargaSobredimensionadaSeg": false,
  "idEmpaqueSeg": 1,
  "idMonedaSeg": 1,
  "costoMercanciaSeg": 100,
  "tipoCambioMxnSeg": 1,
  "costoMercanciaMxnSeg": 100,
  "incrementalSeg": 1,
  "isContenedorAseguradoSeg": false,
  "isRemolqueFullSeg": false,
  "idTipoContenedorUnoSeg": 1,
  "numContenedorUnoSeg": "TEXTO",
  "idTamanoContenedorUnoSeg": 1,
  "idSumaAseguradaContenedorUnoSeg": 1,
  "sumaAseguradaContenedorUnoSeg": 1,
  "idTipoContenedorDosSeg": 1,
  "numContenedorDosSeg": "TEXTO",
  "idTamanoContenedorDosSeg": 1,
  "idSumaAseguradaContenedorDosSeg": 1,
  "sumaAseguradaContenedorDosSeg": 1,
  "observacionSeg": "TEXTO",
  "idClienteSeg": 1,
  "idDomicilioClienteSeg": 1,
  "subtotalProveedorSeg": 100,
  "ivaTotalProveedorSeg": 100,
  "totalProveedorSeg": 100,
  "cuotaAsignadaClienteSeg": 100,
  "ivaAsignadoSeg": 100,
  "subtotalClienteSeg": 100,
  "ivaTotalClienteSeg": 100,
  "totalClienteSeg": 100,
  "idSeguroSafelinkSeg": 1,
  "numOperacionSafelinkSeg": "TEXTO",
  "numSeguridadSafelinkSeg": "TEXTO",
  "condicionObligatoriaSafelinkSeg": "TEXTO",
  "transporteBuqueSafelinkSeg": "TEXTO",
  "rutasProgramadasSafelinkSeg": "TEXTO",
  "caminosCuotaSafelinkSeg": "TEXTO",
  "telefonosCelularesSafelinkSeg": "TEXTO",
  "sellosCandadosSafelinkSeg": "TEXTO",
  "revisionExhaustivaSafelinkSeg": "TEXTO",
  "dimensionesCapacidadSafelinkSeg": "TEXTO",
  "estadiaSafelinkSeg": "TEXTO",
  "sistemasMonitoreoSafelinkSeg": "TEXTO",
  "monitoreoGpsSafelinkSeg": "TEXTO",
  "textoDefaultSafelinkSeg": "TEXTO",
  "fechaCertificadoSeg": "2026-12-11",
  "idCotizacionSeg": 1,
  "idFacturaSeg": 1
}
```

</details>

<details><summary>UpdateDatosComplementariosDto: 8 campos</summary>

Usado por `PATCH /api/seguros/datos-complementarios/:id`. Definido en [seguros/dto/update-datos-complementarios.dto.ts:5](../../backend/src/seguros/dto/update-datos-complementarios.dto.ts#L5).

| Campo | Tipo | Validaciones |
|---|---|---|
| `nomBeneficiarioDosSeg` | string | opcional, texto, máx. 65 |
| `placasSeg` | string | opcional, texto, máx. 25 |
| `marcaSeg` | string | opcional, texto, máx. 25 |
| `serieSeg` | string | opcional, texto, máx. 25 |
| `colorSeg` | string | opcional, texto, máx. 25 |
| `modeloSeg` | string | opcional, texto, máx. 25 |
| `motorSeg` | string | opcional, texto, máx. 35 |
| `nomChoferSeg` | string | opcional, texto, máx. 65 |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "nomBeneficiarioDosSeg": "TEXTO",
  "placasSeg": "TEXTO",
  "marcaSeg": "TEXTO",
  "serieSeg": "TEXTO",
  "colorSeg": "TEXTO",
  "modeloSeg": "TEXTO",
  "motorSeg": "TEXTO",
  "nomChoferSeg": "TEXTO"
}
```

</details>

<details><summary>SaveCalculoDto: 7 campos</summary>

Usado por `PATCH /api/seguros/save-calculos/:id`. Definido en [seguros/dto/save-calculo.dto.ts:4](../../backend/src/seguros/dto/save-calculo.dto.ts#L4).

| Campo | Tipo | Validaciones |
|---|---|---|
| `cuotaCapturada` | number | opcional, número, mín. 0 |
| `primaNetaCapturada` | number | opcional, número, mín. 0 |
| `costoContenedorCapturado` | number | opcional, número, mín. 0 |
| `idMonedaCapturada` | number | opcional, entero |
| `idCotizacionSeg` | number | opcional, entero, mín. 0 |
| `totalClienteSeg` | number | número |
| `costoMonitoreoSatelitalSeg` | number | opcional, número |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "cuotaCapturada": 100,
  "primaNetaCapturada": 1,
  "costoContenedorCapturado": 100,
  "idMonedaCapturada": 1,
  "idCotizacionSeg": 1,
  "totalClienteSeg": 100,
  "costoMonitoreoSatelitalSeg": 100
}
```

</details>

### Sumas aseguradas contenedor

Controlador: [sumas-aseguradas-contenedor/sumas-aseguradas-contenedor.controller.ts](../../backend/src/sumas-aseguradas-contenedor/sumas-aseguradas-contenedor.controller.ts). Servicio: [sumas-aseguradas-contenedor/sumas-aseguradas-contenedor.service.ts](../../backend/src/sumas-aseguradas-contenedor/sumas-aseguradas-contenedor.service.ts).

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `GET /api/sumas-aseguradas-contenedor` | [12](../../backend/src/sumas-aseguradas-contenedor/sumas-aseguradas-contenedor.controller.ts#L12) | Sesión | — | 200 · Arreglo de filas de `sumas_aseguradas_contenedor` | Sí |

**Tablas que usa el módulo:** `sumas_aseguradas_contenedor`.

### Transportes

Controlador: [transportes/transportes.controller.ts](../../backend/src/transportes/transportes.controller.ts). Servicio: [transportes/transportes.service.ts](../../backend/src/transportes/transportes.service.ts).

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `GET /api/transportes` | [12](../../backend/src/transportes/transportes.controller.ts#L12) | Sesión | — | 200 · Arreglo de filas de `transportes` | Sí |

**Tablas que usa el módulo:** `transportes`.

### Transportistas

Controlador: [transportistas/transportistas.controller.ts](../../backend/src/transportistas/transportistas.controller.ts). Servicio: [transportistas/transportistas.service.ts](../../backend/src/transportistas/transportistas.service.ts).

A diferencia de los demás catálogos, el alta regresa la entidad.

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `POST /api/transportistas` | [14](../../backend/src/transportistas/transportistas.controller.ts#L14) | Sesión de personal (perfil 3 rechazado) | cuerpo `CreateTransportistasDto` | 201 · Entidad `transportistas` guardada | Sí |
| `GET /api/transportistas` | [20](../../backend/src/transportistas/transportistas.controller.ts#L20) | Sesión | — | 200 · Arreglo de filas de `transportistas` | Sí |
| `PATCH /api/transportistas/:id` | [26](../../backend/src/transportistas/transportistas.controller.ts#L26) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero); cuerpo `UpdateTransportistasDto` | 200 · Fila de `bitacora` del movimiento | Sí |
| `DELETE /api/transportistas/:id` | [33](../../backend/src/transportistas/transportistas.controller.ts#L33) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero) | 200 · Fila de `bitacora` del movimiento | Sí |

**Errores propios del servicio**

| Endpoint | Códigos y mensajes |
|---|---|
| `POST /` | **503** Error al registrar el transportista |
| `PATCH /:id` | **404** El transportista no existe; **503** Error al actualizar el transportista |
| `DELETE /:id` | **404** El transportista no existe; **503** Error al eliminar el transportista |

**Tablas que usa el módulo:** `transportistas`.

<details><summary>CreateTransportistasDto: 2 campos</summary>

Usado por `POST /api/transportistas`. Definido en [transportistas/dto/create-transportistas.dto.ts:3](../../backend/src/transportistas/dto/create-transportistas.dto.ts#L3).

| Campo | Tipo | Validaciones |
|---|---|---|
| `nomTransportista` | string | obligatorio, texto, mín. 1, máx. 65 |
| `isMonitoreoEspecializadoT` | boolean | booleano |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "nomTransportista": "TEXTO",
  "isMonitoreoEspecializadoT": false
}
```

</details>

<details><summary>UpdateTransportistasDto: 2 campos</summary>

Usado por `PATCH /api/transportistas/:id`. Definido en [transportistas/dto/update-transportistas.dto.ts:3](../../backend/src/transportistas/dto/update-transportistas.dto.ts#L3).

| Campo | Tipo | Validaciones |
|---|---|---|
| `nomTransportista` | string | obligatorio, texto, mín. 1, máx. 65 |
| `isMonitoreoEspecializadoT` | boolean | booleano |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "nomTransportista": "TEXTO",
  "isMonitoreoEspecializadoT": false
}
```

</details>

### Traslados

Controlador: [traslados/traslados.controller.ts](../../backend/src/traslados/traslados.controller.ts). Servicio: [traslados/traslados.service.ts](../../backend/src/traslados/traslados.service.ts).

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `POST /api/traslados` | [14](../../backend/src/traslados/traslados.controller.ts#L14) | Sesión de personal (perfil 3 rechazado) | cuerpo `CreateTrasladosDto` | 201 · Fila de `bitacora` del movimiento | Sí |
| `GET /api/traslados` | [20](../../backend/src/traslados/traslados.controller.ts#L20) | Sesión | — | 200 · Arreglo de filas de `traslados` | Sí |
| `PATCH /api/traslados/:id` | [26](../../backend/src/traslados/traslados.controller.ts#L26) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero); cuerpo `UpdateTrasladosDto` | 200 · Fila de `bitacora` del movimiento | Sí |
| `DELETE /api/traslados/:id` | [33](../../backend/src/traslados/traslados.controller.ts#L33) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero) | 200 · Fila de `bitacora` del movimiento | Sí |

**Errores propios del servicio**

| Endpoint | Códigos y mensajes |
|---|---|
| `POST /` | **503** Error al registrar el traslado |
| `PATCH /:id` | **404** La forma de traslado no existe; **503** Error al actualizar el traslado |
| `DELETE /:id` | **404** La forma de traslado no existe; **503** Error al eliminar el traslado |

**Tablas que usa el módulo:** `traslados`.

<details><summary>CreateTrasladosDto: 1 campos</summary>

Usado por `POST /api/traslados`. Definido en [traslados/dto/create-traslados.dto.ts:3](../../backend/src/traslados/dto/create-traslados.dto.ts#L3).

| Campo | Tipo | Validaciones |
|---|---|---|
| `nomTraslado` | string | obligatorio, texto, mín. 1, máx. 100 |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "nomTraslado": "TEXTO"
}
```

</details>

<details><summary>UpdateTrasladosDto: 1 campos</summary>

Usado por `PATCH /api/traslados/:id`. Definido en [traslados/dto/update-traslados.dto.ts:3](../../backend/src/traslados/dto/update-traslados.dto.ts#L3).

| Campo | Tipo | Validaciones |
|---|---|---|
| `nomTraslado` | string | obligatorio, texto, mín. 1, máx. 100 |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "nomTraslado": "TEXTO"
}
```

</details>

### Ubicaciones bienes

Controlador: [ubicaciones-bienes/ubicaciones-bienes.controller.ts](../../backend/src/ubicaciones-bienes/ubicaciones-bienes.controller.ts). Servicio: [ubicaciones-bienes/ubicaciones-bienes.service.ts](../../backend/src/ubicaciones-bienes/ubicaciones-bienes.service.ts).

`GET /:id` recibe el tipo de transporte y regresa un rango fijo de ids definido en el servicio.

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `GET /api/ubicaciones-bienes` | [12](../../backend/src/ubicaciones-bienes/ubicaciones-bienes.controller.ts#L12) | Sesión | — | 200 · Arreglo de filas de `ubicaciones_bienes` | **No** |
| `GET /api/ubicaciones-bienes/:id` | [17](../../backend/src/ubicaciones-bienes/ubicaciones-bienes.controller.ts#L17) | Sesión | ruta `id` (entero) | 200 · Arreglo de filas de `ubicaciones_bienes` | Sí |

**Tablas que usa el módulo:** `ubicaciones_bienes`.

### Uso cfdi

Controlador: [uso-cfdi/uso-cfdi.controller.ts](../../backend/src/uso-cfdi/uso-cfdi.controller.ts). Servicio: [uso-cfdi/uso-cfdi.service.ts](../../backend/src/uso-cfdi/uso-cfdi.service.ts).

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `GET /api/uso-cfdi` | [12](../../backend/src/uso-cfdi/uso-cfdi.controller.ts#L12) | Sesión | — | 200 · Arreglo de filas de `uso_cfdi` | Sí |

**Tablas que usa el módulo:** `uso_cfdi`.

### Usuarios

Controlador: [usuarios/usuarios.controller.ts](../../backend/src/usuarios/usuarios.controller.ts). Servicio: [usuarios/usuarios.service.ts](../../backend/src/usuarios/usuarios.service.ts), [usuarios/recuperar-password.service.ts](../../backend/src/usuarios/recuperar-password.service.ts).

`DELETE` alterna entre activo e inactivo. Solo un administrador modifica a otro administrador. Ver SEG-17.

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `POST /api/usuarios` | [39](../../backend/src/usuarios/usuarios.controller.ts#L39) | Sesión + permiso `/configuracion/usuarios` | cuerpo `CreateUsuariosDto` | 201 · Fila de `bitacora` del movimiento | Sí |
| `POST /api/usuarios/:id/reenviar-acceso` | [59](../../backend/src/usuarios/usuarios.controller.ts#L59) | Sesión + permiso `/configuracion/usuarios` | ruta `id` (entero) | 200 · Fila de `bitacora` del movimiento | Sí |
| `POST /api/usuarios/forgotPassword` | [67](../../backend/src/usuarios/usuarios.controller.ts#L67) | **Público** | cuerpo `SolicitarRecuperacionDto` | 200 · `{ message }`, igual exista o no el correo | Sí |
| `POST /api/usuarios/reset-password/validar` | [74](../../backend/src/usuarios/usuarios.controller.ts#L74) | **Público** | cuerpo `ValidarRecuperacionDto` | 200 · `{ "valido": true }` | Sí |
| `POST /api/usuarios/reset-password` | [81](../../backend/src/usuarios/usuarios.controller.ts#L81) | **Público** | cuerpo `RestablecerPasswordDto` | 200 · `{ message }` | Sí |
| `GET /api/usuarios` | [88](../../backend/src/usuarios/usuarios.controller.ts#L88) | Sesión de personal (perfil 3 rechazado) | — | 200 · `[{ idUsuario, nomUsuario, correoU, idPerfilU, nomPerfil, idEmpresaU, idEstatusU }]` | Sí |
| `PATCH /api/usuarios/mi-contrasena` | [95](../../backend/src/usuarios/usuarios.controller.ts#L95) | Sesión (solo su propia cuenta) | cuerpo `CambiarPasswordDto` | 200 · `{ message }` | Sí |
| `PATCH /api/usuarios/mi-contrasena-safelink` | [107](../../backend/src/usuarios/usuarios.controller.ts#L107) | Sesión (solo su propia cuenta) | cuerpo `CambiarPasswordSafelinkDto` | 200 · `{ message }` | Sí |
| `PATCH /api/usuarios/:id` | [114](../../backend/src/usuarios/usuarios.controller.ts#L114) | Sesión + permiso `/configuracion/usuarios` | ruta `id` (entero); cuerpo `UpdateUsuariosDto` | 200 · Fila de `bitacora` del movimiento | Sí |
| `PATCH /api/usuarios/confirm/:id` | [121](../../backend/src/usuarios/usuarios.controller.ts#L121) | Sesión (solo su propia cuenta) | ruta `id` (entero) | 200 · `"confirmado"` | Sí |
| `DELETE /api/usuarios/:id` | [131](../../backend/src/usuarios/usuarios.controller.ts#L131) | Sesión + permiso `/configuracion/usuarios` | ruta `id` (entero) | 200 · Fila de `bitacora` del movimiento | Sí |

**Errores propios del servicio**

| Endpoint | Códigos y mensajes |
|---|---|
| `POST /` | **403** Solo un administrador puede modificar a otro administrador o asignar ese perfil; **404** El usuario no existe; **409** El correo ya existe; **500** Error enviando correo; **503** Error al registrar el usuario |
| `POST /:id/reenviar-acceso` | **403** Solo un administrador puede modificar a otro administrador o asignar ese perfil; **404** El usuario no existe; **409** El usuario está inactivo. Actívalo antes de reenviar el correo · El usuario ya definió su contraseña. Si la olvidó, puede recuperarla desde el inicio de sesión; **429** El correo se envió hace menos de un minuto. Espera un momento antes de reenviarlo; **500** Error enviando correo |
| `POST /forgotPassword` | **500** Error enviando correo |
| `PATCH /mi-contrasena` | **400** La contraseña actual es incorrecta · La nueva contraseña debe ser distinta a la actual; **404** El usuario no existe |
| `PATCH /mi-contrasena-safelink` | **404** El usuario no existe |
| `PATCH /:id` | **403** No puedes cambiar tu propio perfil · Solo un administrador puede modificar a otro administrador o asignar ese perfil; **404** El usuario no existe; **503** Error al actualizar el usuario |
| `PATCH /confirm/:id` | **403** Solo puedes confirmar tus propios términos y condiciones; **404** El usuario no existe; **503** Error al actualizar el usuario |
| `DELETE /:id` | **403** Solo un administrador puede modificar a otro administrador o asignar ese perfil; **404** El usuario no existe; **503** Error al eliminar el usuario · Error al eliminar |

**Tablas que usa el módulo:** `perfiles`, `usuarios`.

<details><summary>CreateUsuariosDto: 4 campos</summary>

Usado por `POST /api/usuarios`. Definido en [usuarios/dto/create-usuarios.dto.ts:5](../../backend/src/usuarios/dto/create-usuarios.dto.ts#L5).

| Campo | Tipo | Validaciones |
|---|---|---|
| `nomUsuario` | string | obligatorio, texto, mín. 1, máx. 60 |
| `correoU` | string | obligatorio, mín. 1, máx. 50, CorreoNormalizado |
| `idPerfilU` | number | obligatorio, número |
| `idEmpresaU` | number | obligatorio, número |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "nomUsuario": "TEXTO",
  "correoU": "contacto@ejemplo.com",
  "idPerfilU": 1,
  "idEmpresaU": 1
}
```

</details>

<details><summary>SolicitarRecuperacionDto: 1 campos</summary>

Usado por `POST /api/usuarios/forgotPassword`. Definido en [usuarios/dto/recuperar-password.dto.ts:5](../../backend/src/usuarios/dto/recuperar-password.dto.ts#L5).

| Campo | Tipo | Validaciones |
|---|---|---|
| `correoU` | string | obligatorio, máx. 50, correo, normaliza texto |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "correoU": "contacto@ejemplo.com"
}
```

</details>

<details><summary>ValidarRecuperacionDto: 1 campos</summary>

Usado por `POST /api/usuarios/reset-password/validar`. Definido en [usuarios/dto/recuperar-password.dto.ts:13](../../backend/src/usuarios/dto/recuperar-password.dto.ts#L13).

| Campo | Tipo | Validaciones |
|---|---|---|
| `token` | string | obligatorio, texto, máx. 1000 |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "token": "<token del enlace>"
}
```

</details>

<details><summary>RestablecerPasswordDto: 2 campos</summary>

Usado por `POST /api/usuarios/reset-password`. Definido en [usuarios/dto/recuperar-password.dto.ts:20](../../backend/src/usuarios/dto/recuperar-password.dto.ts#L20).

| Campo | Tipo | Validaciones |
|---|---|---|
| `token` | string | obligatorio, texto, máx. 1000 |
| `passwordU` | string | obligatorio, 8 a 15, mayúscula, número y especial |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "token": "<token del enlace>",
  "passwordU": "<contraseña>"
}
```

</details>

<details><summary>CambiarPasswordDto: 2 campos</summary>

Usado por `PATCH /api/usuarios/mi-contrasena`. Definido en [usuarios/dto/cambiar-password.dto.ts:5](../../backend/src/usuarios/dto/cambiar-password.dto.ts#L5).

| Campo | Tipo | Validaciones |
|---|---|---|
| `passwordActual` | string | texto, obligatorio, máx. 100 |
| `passwordNueva` | string | 8 a 15, mayúscula, número y especial |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "passwordActual": "<contraseña>",
  "passwordNueva": "<contraseña>"
}
```

</details>

<details><summary>CambiarPasswordSafelinkDto: 1 campos</summary>

Usado por `PATCH /api/usuarios/mi-contrasena-safelink`. Definido en [usuarios/dto/cambiar-password.dto.ts:15](../../backend/src/usuarios/dto/cambiar-password.dto.ts#L15).

| Campo | Tipo | Validaciones |
|---|---|---|
| `contrasenaSafelinkU` | string | texto, obligatorio, máx. 35 |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "contrasenaSafelinkU": "<contraseña>"
}
```

</details>

<details><summary>UpdateUsuariosDto: 6 campos</summary>

Usado por `PATCH /api/usuarios/:id`. Definido en [usuarios/dto/update-usuarios.dto.ts:5](../../backend/src/usuarios/dto/update-usuarios.dto.ts#L5).

| Campo | Tipo | Validaciones |
|---|---|---|
| `nomUsuario` | string | opcional, texto, mín. 1, máx. 60 |
| `passwordU` | string | opcional, 8 a 15, mayúscula, número y especial |
| `idPerfilU` | number | opcional, número, mayor a 0 |
| `idEmpresaU` | number | opcional, número |
| `primeraVezU` | number | opcional, número |
| `contrasenaSafelinkU` | string | opcional, texto, máx. 35 |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "nomUsuario": "TEXTO",
  "passwordU": "<contraseña>",
  "idPerfilU": 1,
  "idEmpresaU": 1,
  "primeraVezU": 1,
  "contrasenaSafelinkU": "<contraseña>"
}
```

</details>

### Vehiculos

Controlador: [vehiculos/vehiculos.controller.ts](../../backend/src/vehiculos/vehiculos.controller.ts). Servicio: [vehiculos/vehiculos.service.ts](../../backend/src/vehiculos/vehiculos.service.ts).

| Método y URL | Línea | Acceso | Entrada | Respuesta correcta | Web |
|---|---|---|---|---|---|
| `POST /api/vehiculos` | [14](../../backend/src/vehiculos/vehiculos.controller.ts#L14) | Sesión de personal (perfil 3 rechazado) | cuerpo `CreateVehiculosDto` | 201 · Fila de `bitacora` del movimiento | Sí |
| `GET /api/vehiculos` | [20](../../backend/src/vehiculos/vehiculos.controller.ts#L20) | Sesión | — | 200 · Arreglo de filas de `vehiculos` | Sí |
| `PATCH /api/vehiculos/:id` | [26](../../backend/src/vehiculos/vehiculos.controller.ts#L26) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero); cuerpo `UpdateVehiculosDto` | 200 · Fila de `bitacora` del movimiento | Sí |
| `DELETE /api/vehiculos/:id` | [33](../../backend/src/vehiculos/vehiculos.controller.ts#L33) | Sesión de personal (perfil 3 rechazado) | ruta `id` (entero) | 200 · Fila de `bitacora` del movimiento | Sí |

**Errores propios del servicio**

| Endpoint | Códigos y mensajes |
|---|---|
| `POST /` | **503** Error al registrar el vehiculo |
| `PATCH /:id` | **404** El vehiculo no existe; **503** Error al actualizar el vehiculo |
| `DELETE /:id` | **404** El vehiculo no existe; **503** Error al eliminar el vehiculo |

**Tablas que usa el módulo:** `vehiculos`.

<details><summary>CreateVehiculosDto: 1 campos</summary>

Usado por `POST /api/vehiculos`. Definido en [vehiculos/dto/create-vehiculos.dto.ts:3](../../backend/src/vehiculos/dto/create-vehiculos.dto.ts#L3).

| Campo | Tipo | Validaciones |
|---|---|---|
| `nomVehiculo` | string | obligatorio, texto, mín. 1, máx. 50 |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "nomVehiculo": "TEXTO"
}
```

</details>

<details><summary>UpdateVehiculosDto: 1 campos</summary>

Usado por `PATCH /api/vehiculos/:id`. Definido en [vehiculos/dto/update-vehiculos.dto.ts:3](../../backend/src/vehiculos/dto/update-vehiculos.dto.ts#L3).

| Campo | Tipo | Validaciones |
|---|---|---|
| `nomVehiculo` | string | obligatorio, texto, mín. 1, máx. 50 |

Ejemplo con la forma del DTO y valores ficticios:

```json
{
  "nomVehiculo": "TEXTO"
}
```

</details>

## Controladores sin rutas activas

`conceptos-bitacora` y `facturas-pagos` tienen controlador, pero sus rutas están comentadas. Sus servicios sí se usan de forma interna.
