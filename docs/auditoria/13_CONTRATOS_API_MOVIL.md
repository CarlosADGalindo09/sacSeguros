# 13. Contratos del API para móvil

Este documento separa dos cosas:

- **Parte A, "Hoy":** lo que el backend responde en el código actual. Los valores de los ejemplos son ficticios.
- **Parte B, "Propuesta v1":** lo que se recomienda construir para la app. **Nada de la parte B existe todavía.**

El inventario completo de los 198 endpoints está en [09_INVENTARIO_API.md](09_INVENTARIO_API.md).

# Parte A. Hoy

## Reglas generales actuales

| Tema | Comportamiento |
|---|---|
| Base | `/api`, sin versión |
| Autenticación | Cookie `tokenCookieUser`. El guard rechaza peticiones que solo llevan `Authorization: Bearer` (MOV-01) |
| Duración | 24 horas, sin renovación |
| Cuerpo | JSON. Un campo que no está en el DTO produce 400 |
| Paginación | No existe. Los listados regresan todo (REN-02) |
| Creación correcta | 201 en `POST`, salvo los que fijan 200 |
| Ids inválidos en la ruta | 406 en la mayoría de los controladores |

### Tipos de dato

Las consultas con SQL directo no regresan los mismos tipos que las consultas por entidad (MOV-03).

| Dato | En consultas SQL | Cuidado en la app |
|---|---|---|
| Booleano | `0` o `1` | No convertir directo a `bool` |
| Importe `DECIMAL` | Texto: `"1500.00"` | Convertir a `Decimal`, nunca a `double` |
| `DATE` | `"2026-12-11"` | Es fecha sin hora; no aplicar zona horaria |
| `DATETIME` | ISO en UTC: `"2026-12-11T18:30:00.000Z"` | Mostrar en hora local |
| Fecha con formato de pantalla | `"11/12/2026"` en algunos, como adeudos | No se puede ordenar como texto |
| No encontrado | En varios `detalles/:id`, 200 con cuerpo vacío | Revisar antes de convertir |

## Errores

No hay un formato propio; se usa el de NestJS.

Error del servicio, lanzado con `HttpException` y un texto:

```json
{ "statusCode": 404, "message": "El seguro no existe" }
```

Error de una excepción con nombre, como la de sesión:

```json
{ "message": "Correo o contraseña incorrectos", "error": "Unauthorized", "statusCode": 401 }
```

Error de validación, donde `message` es un **arreglo**:

```json
{
  "message": ["numGuiaSeg should not be empty", "idClienteSeg must be a positive number"],
  "error": "Bad Request",
  "statusCode": 400
}
```

| Código | Uso actual |
|---|---|
| 400 | Validación del DTO o archivo inválido |
| 401 | Sin sesión, sesión vencida, usuario desactivado o credenciales incorrectas |
| 403 | Documento de otro cliente o perfil sin permiso |
| 404 | No existe el registro |
| 406 | El id de la ruta no es entero |
| 409 | Duplicado o estado que no lo permite |
| 502 | Falla de Safelink o SICOFI; el texto puede incluir detalle del proveedor |
| 503 | No se pudo guardar |

**Problema para la app:** no hay un código estable. Para distinguir "sesión vencida" de "contraseña incorrecta" tendría que comparar textos.

## Usuario de la sesión

`POST /api/auth/login`

```json
{
  "correoU": "contacto@ejemplo.com",
  "passwordU": "<contraseña>"
}
```

Respuesta 200. El token **no** viene en el cuerpo, solo en la cookie. `GET /api/auth/me` regresa la misma forma.

```json
{
  "idUsuario": 12,
  "nomUsuario": "USUARIO DE EJEMPLO",
  "correoU": "contacto@ejemplo.com",
  "idPerfilU": 3,
  "nomPerfil": "PERSONAL DEL CLIENTE",
  "permisos": ["/seguros", "/facturas", "/catalogos/clientes", "/catalogos/beneficiarios"],
  "primeraVezU": 1,
  "tipoCambio": 18.5
}
```

`permisos` contiene claves del menú, no permisos del API. `primeraVezU` es número y `tipoCambio` puede llegar como `null`.

## Seguro

Lo regresan `GET /api/seguros`, `GET /api/seguros/:id` (arreglos) y `GET /api/seguros/detalles/:id` (un objeto). Son cerca de 130 campos planos; consulta en [seguros.service.ts:846](../../backend/src/seguros/seguros.service.ts#L846).

| Grupo | Campos |
|---|---|
| Identidad | `idSeguro`, `idTipoSolicitudSeg`, `idProveedorSeg`, `nomAsegurado`, `idEstatusSeg`, `isFijoSeg`, `fechaAltaSeg`, `idUsuarioSeg`, `nomUsuario` |
| Cliente | `idClienteBaseSeg`, `nomClienteBase`, `idClienteSeg`, `nomCliente`, `rfcC`, `correoC`, `nomFormaPago`, `idDomicilioClienteSeg`, `codigoPostalDC`, `estadoDC`, `municipioDC`, `coloniaDC`, `calleDC`, `numExteriorDC`, `numInteriorDC` |
| Beneficiario | `idBeneficiarioSeg`, `nomBeneficiario`, `rfcB`, `codigoPostalB`, `estadoB`, `municipioB`, `coloniaB`, `calleB`, `numExteriorB`, `numInteriorB`, `nomBeneficiarioDosSeg` |
| Cobertura | `numGuiaSeg`, `fechaCoberturaSeg`, `horaCoberturaSeg`, `fechaLlegadaSeg`, `fechaCertificadoSeg` |
| Transporte | `idTransportistaSeg`, `nomTransportista`, `isMonitoreoEspecializadoT`, `idLineaTransporteSeg`, `nomLineaTransporte`, `idVehiculoSeg`, `nomVehiculo`, `placasSeg`, `marcaSeg`, `serieSeg`, `colorSeg`, `modeloSeg`, `motorSeg`, `nomChoferSeg`, `idTransporteSeg`, `nomTransporte`, `idBuqueSeg`, `nomBuque`, `numViajeBuqueSeg`, `idEmbarqueSeg`, `nomEmbarque`, `idCarreteraSeg`, `nomCarretera`, `idTrasladoSeg`, `nomTraslado`, `isGpsSeg` |
| Ruta | `idPaisOrigenSeg`, `nomPaisOrigen`, `idPaisOrigenCoberturaSeg`, `nomPaisOrigenCobertura`, `idEstadoOrigenCoberturaSeg`, `nomEstadoOrigenCobertura`, `municipioOrigenCoberturaSeg` y sus equivalentes de destino y viaje redondo; `isRedondoSeg`, `rutaViajeSeg`, `nomUbicacionBien`, `nomPuertoCarga`, `nomPuertoDescarga` |
| Mercancía | `mercanciaSeg`, `idComoditySeg`, `nomComodity`, `isCargaSobredimensionadaSeg`, `isMalEstadoMercanciaSeg`, `isContinuidadTransitoSeg`, `idEmpaqueSeg`, `nomEmpaque`, `idMonedaSeg`, `nomMoneda`, `costoMercanciaSeg`, `tipoCambioMxnSeg`, `costoMercanciaMxnSeg`, `incrementalSeg`, `observacionSeg` |
| Contenedores | `isContenedorAseguradoSeg`, `isRemolqueFullSeg`, `idTipoContenedorUnoSeg`, `numContenedorUnoSeg`, `nomTamanoContenedorUno`, `sumaAseguradaContenedorUnoSeg` y los mismos con `Dos` |
| Importes del cliente | `cuotaAsignadaClienteSeg`, `isCuotaMinimaSeg`, `ivaAsignadoSeg`, `subtotalClienteSeg`, `ivaTotalClienteSeg`, `totalClienteSeg` |
| **Importes internos** | `subtotalProveedorSeg`, `ivaTotalProveedorSeg`, `totalProveedorSeg` |
| Safelink | `idSeguroSafelinkSeg`, `numOperacionSafelinkSeg`, `numSeguridadSafelinkSeg` y 11 textos de condiciones que terminan en `SafelinkSeg` |
| Relaciones y monitoreo | `idCotizacionSeg`, `idFacturaSeg`, `serieLocalF`, `folioLocalF`, `isMonitoreoSatelitalSeg`, `costoMonitoreoSatelitalSeg`, `isMonitoreoEspecializadoSeg` |

**Importante:** el perfil 3 recibe también el costo del proveedor, es decir, el margen de SAC. La versión 1 no debe incluirlo para ese perfil.

| `idEstatusSeg` | Significado |
|---|---|
| 0 | Solicitud |
| 1 | Borrador en Safelink |
| 2 | Certificado |
| 3 | Calculado |
| 4 | Facturado |
| 5 | Pagado |

### Crear solicitud

`POST /api/seguros/carga` recibe `CreateSegurosDto` y responde 201 con el seguro completo. `POST /api/seguros/contenedor` recibe un **arreglo** del mismo DTO, cuyos elementos no se validan (VAL-02), y responde 201 con `"ok"`, sin los ids creados.

Los 113 DTO, con sus campos y un ejemplo, están en el [09](09_INVENTARIO_API.md). El servidor solo exige estos campos en una solicitud de carga:

`idProveedorSeg`, `idTipoSolicitudSeg`, `idClienteBaseSeg`, `idBeneficiarioSeg`, `numGuiaSeg`, `idClienteSeg`, `idDomicilioClienteSeg`, `idUsuarioSeg`, `idEstatusSeg` y los booleanos `isGpsSeg`, `isMalEstadoMercanciaSeg`, `isContinuidadTransitoSeg`, `isRedondoSeg`, `isCargaSobredimensionadaSeg`, `isContenedorAseguradoSeg`, `isRemolqueFullSeg`.

Todo lo demás que la pantalla marca como obligatorio se puede omitir si se llama al API directamente (VAL-01). Los importes, `idUsuarioSeg` e `idEstatusSeg` no deberían venir del cliente.

## Factura

La regresan `GET /api/facturas`, `GET /api/facturas/:id` (arreglos) y `GET /api/facturas/detalles/:id` (un objeto).

```json
{
  "idFactura": 1,
  "idTipoF": 1,
  "idClienteF": 1,
  "numOperacionSafelinkSeg": "TEXTO",
  "numSeguridadSafelinkSeg": "TEXTO",
  "nomClienteBase": "CLIENTE BASE DE EJEMPLO",
  "nomCliente": "CLIENTE DE EJEMPLO",
  "rfcC": "XAXX010101000",
  "correoC": "contacto@ejemplo.com",
  "diasVencimientoC": 30,
  "serieLocalF": "A",
  "folioLocalF": "100",
  "fechaFacturaF": "2026-12-11T18:30:00.000Z",
  "metodoPagoF": "PPD",
  "subtotalF": "1000.00",
  "ivaF": "160.00",
  "retIvaF": "0.00",
  "retIsrF": "0.00",
  "totalF": "1160.00",
  "abonadoF": "0.00",
  "restaF": "1160.00",
  "uuidF": "00000000-0000-0000-0000-000000000000",
  "fechaAltaF": "2026-12-11T18:30:00.000Z",
  "idEstatusF": 2,
  "origenF": "SEGUROS",
  "mensajePdfF": null,
  "isFijoF": 0
}
```

Los listados agregan `idMotivoCancelacionF`, `codigoMC` y `motivoCancelacion`.

| Campo | Valores |
|---|---|
| `idEstatusF` | 0 cancelada, 1 solicitud, 2 pendiente de pago, 3 pagada |
| `idTipoF` | 1 factura, 2 complemento de pago |

El perfil 3 solo recibe estatus mayores a 1, por lo que no ve facturas canceladas ni solicitudes.

### Facturas por pagar

`GET /api/facturas/adeudos-cliente`, solo perfil 3:

```json
[
  {
    "idFactura": 1,
    "folio": "A 100",
    "nomCliente": "CLIENTE DE EJEMPLO",
    "fechaVencimiento": "10/01/2027",
    "vencida": false,
    "restaF": 1160
  }
]
```

## Cliente y beneficiario

**Cliente**, en `GET /api/clientes/:idUsuario`: `idCliente`, `idClienteBaseC`, `nomClienteBase`, `nomCliente`, `rfcC`, `idRegimenFiscalC`, `nomRegimenFiscal`, `idFormaPagoC`, `nomFormaPago`, `correoC`, domicilio terminado en `C`, `diasVencimientoC`, `isDefaultC`, más **condiciones comerciales**: `cuotaAsignadaC`, `cuotaContenedorUnoC`, `cuotaContenedorDosC`, `costoContenedor…SafeC` y `costoMinimoSafelinkC`.

**Beneficiario**, en `GET /api/beneficiarios/:idUsuario`: todas las columnas de `beneficiarios` y las de sus catálogos unidos, porque usa `SELECT *`.

### Constancia fiscal

`POST /api/beneficiarios/constancia/leer`, `multipart/form-data`, campo `constancia`, PDF de máximo 5 MB. Responde 200:

```json
{
  "nomBeneficiario": "EMPRESA DE EJEMPLO",
  "rfcB": "XAXX010101000",
  "codigoPostalB": "64000",
  "pais": "MEXICO",
  "estado": "NUEVO LEON",
  "municipioB": "MONTERREY",
  "coloniaB": "CENTRO",
  "calleB": "CALLE DE EJEMPLO",
  "numExteriorB": "100",
  "numInteriorB": ""
}
```

## Archivos actuales

| Archivo | Endpoint | Tipo | Acceso |
|---|---|---|---|
| Certificado | `GET /api/seguros/download-certificado-pdf/:id` | PDF | Sesión y su cliente |
| Borrador en Excel | `GET /api/seguros/excel/:id` | XLSX | Sesión y su cliente |
| Factura | `GET /api/facturas/download-pdf/:id`, `download-xml/:id`, `download-zip/:id` | PDF, XML, ZIP | Sesión y su cliente |
| Cotización | `GET /api/cotizaciones/download-pdf/:id` | PDF | Sesión y quien la creó |
| Constancia | `GET /api/beneficiarios/:id/constancia` | PDF | Sesión y su cliente |
| Imágenes y PDF del inicio | `/api/uploads/…` | Imagen, PDF | **Público** |

Las descargas llegan como binario con `Content-Disposition` y `Content-Length`, que la app puede usar para el nombre y el avance.

# Parte B. Propuesta v1

> Diseño recomendado. No está implementado y requiere autorización.

## Reglas

| Tema | Propuesta |
|---|---|
| Base | `/api/v1`. Las rutas actuales siguen para la web |
| Autenticación | `Authorization: Bearer <accessToken>` |
| Identidad | Siempre de la sesión; nunca `idUsuario` en la ruta o el cuerpo |
| Importes | Texto decimal, con moneda aparte |
| Fechas | `AAAA-MM-DD` para día; ISO 8601 con zona para instante |
| Booleanos | `true` o `false` |
| Estatus | Código de texto estable, no el número |
| Creaciones | `Idempotency-Key` obligatorio (MOV-02) |
| Cambios de estado | `POST` o `PUT`, nunca `GET` (ARQ-01) |

### Encabezados de la app

| Encabezado | Ejemplo | Para qué |
|---|---|---|
| `X-App-Version` | `1.2.0` | Aviso de versión mínima |
| `X-Platform` | `android` | Soporte |
| `X-Request-Id` | UUID | Rastrear un error de punta a punta |

## Formato de error

```json
{
  "statusCode": 409,
  "code": "SEGURO_ESTATUS_INVALIDO",
  "message": "El seguro ya fue certificado",
  "fields": [],
  "requestId": "0f8c1b1e-0000-0000-0000-000000000000"
}
```

En validación, `fields` lleva `{ "field": "numGuia", "code": "REQUERIDO", "message": "Escribe el número de guía" }`.

| Código | HTTP | Qué hace la app |
|---|---|---|
| `TOKEN_EXPIRADO` | 401 | Renueva y repite una vez |
| `SESION_REVOCADA` | 401 | Va al acceso |
| `CREDENCIALES_INVALIDAS` | 401 | Muestra el mensaje |
| `SIN_PERMISO` | 403 | Muestra el mensaje |
| `NO_ENCONTRADO` | 404 | Regresa al listado |
| `VALIDACION` | 400 | Marca los campos |
| `CONFLICTO_VERSION` | 409 | Recarga el registro |
| `VERSION_NO_SOPORTADA` | 426 | Pide actualizar |
| `DEMASIADOS_INTENTOS` | 429 | Espera lo que diga `Retry-After` |
| `PROVEEDOR_NO_DISPONIBLE` | 502 | Permite reintentar |

## Autenticación

`POST /api/v1/auth/mobile/login`

```json
{
  "correo": "contacto@ejemplo.com",
  "password": "<contraseña>",
  "dispositivo": { "id": "<uuid de instalación>", "nombre": "Pixel 9", "plataforma": "android" }
}
```

```json
{
  "accessToken": "<jwt de 15 minutos>",
  "expiresIn": 900,
  "refreshToken": "<valor aleatorio>",
  "usuario": {
    "id": 12,
    "nombre": "USUARIO DE EJEMPLO",
    "perfil": "CLIENTE",
    "permisos": ["seguros.ver", "seguros.solicitar", "facturas.ver"],
    "terminosAceptados": true
  }
}
```

`POST /api/v1/auth/mobile/refresh` recibe `{ "refreshToken": "…" }` y regresa un par nuevo. El anterior deja de servir; si se vuelve a usar, se revoca la sesión.

## Paginación

`GET /api/v1/seguros?page=1&pageSize=20&estatus=CERTIFICADO&q=texto&desde=2026-12-01&hasta=2026-12-31&sort=-fechaAlta`

```json
{
  "data": [
    {
      "id": 1,
      "tipo": "CARGA",
      "estatus": "CERTIFICADO",
      "guia": "GUIA-001",
      "cliente": "CLIENTE DE EJEMPLO",
      "beneficiario": "BENEFICIARIO DE EJEMPLO",
      "mercancia": "MERCANCIA DE EJEMPLO",
      "fechaCobertura": "2026-12-11",
      "sumaAsegurada": { "monto": "150000.00", "moneda": "MXN" },
      "fijado": false,
      "acciones": ["ver", "descargar", "enviar"]
    }
  ],
  "meta": { "page": 1, "pageSize": 20, "total": 135, "hasNext": true }
}
```

Tamaño máximo: 100. El mismo sobre `data` y `meta` para todos los listados.

## Solicitud de seguro

`POST /api/v1/seguros/solicitudes-carga` con `Idempotency-Key`. La app envía solo lo capturado:

```json
{
  "clienteId": 1,
  "domicilioId": 1,
  "beneficiarioId": 1,
  "guia": "GUIA-001",
  "cobertura": { "fecha": "2026-12-15", "hora": "10:00", "fechaLlegada": "2026-12-20" },
  "transporte": { "tipoId": 4, "embarqueId": 1, "trasladoId": 1, "gps": true },
  "ruta": {
    "paisOrigenBienId": 1,
    "origen": { "paisId": 1, "estadoId": 1, "municipio": "MONTERREY" },
    "destino": { "paisId": 1, "estadoId": 2, "municipio": "QUERETARO" },
    "ubicacionBienId": 1
  },
  "mercancia": {
    "descripcion": "MERCANCIA DE EJEMPLO",
    "comodityId": 1,
    "empaqueId": 1,
    "monedaId": 1,
    "valor": "150000.00"
  }
}
```

El servidor pone usuario, estatus, tipo de cambio e importes, y responde 201 con el id, el estatus y las acciones disponibles. Para contenedores, la respuesta debe incluir los ids creados, uno por contenedor.

## Archivos

| Tema | Propuesta |
|---|---|
| Descarga | `GET /api/v1/…/{tipo}` con Bearer; respuesta binaria |
| Nombre | `Content-Disposition`, sin datos personales |
| Subida | `multipart/form-data`, 5 MB, tipo comprobado por contenido |
| Archivos del inicio | Ruta con sesión si el documento no es público |

## Versionamiento

1. Los cambios compatibles, como un campo nuevo opcional, se hacen en v1. La app ignora lo que no conoce.
2. Quitar, renombrar o cambiar el tipo de un campo exige v2.
3. Una versión retirada convive al menos seis meses; se mide su uso antes de apagarla.
4. `GET /api/v1/app/version` regresa la versión mínima y la recomendada por plataforma.
5. El contrato se publica con OpenAPI y una prueba evita cambios accidentales.

## Endpoints actuales que requieren ajuste

| Hoy | Problema | En v1 |
|---|---|---|
| `GET /seguros`, `/seguros/:id` | 130 campos, sin página, incluye costo del proveedor | Resumen paginado por sesión |
| `GET /facturas`, `/facturas/:id` | Sin página | Resumen paginado |
| `GET /clientes/:id`, `/beneficiarios/:id` | Confían en el id de la ruta (SEG-04) | Por sesión, con DTO de salida |
| `GET /codigo-postal` | Regresa toda la tabla (REN-01) | `GET /codigos-postales/{cp}` |
| `GET /puerto-aeropuerto/:id`, `/buques` | Listas grandes | Búsqueda con `q` |
| `GET /seguros/fijar/:id`, `/facturas/fijar/:id` | Modifica con GET y alterna | `PUT` con el valor |
| `POST /seguros/carga` | Importes y estatus del cliente | Solo captura |
| `POST /seguros/contenedor` | Arreglo sin validar; responde `"ok"` | Validado; regresa ids |
| `GET /cotizaciones/send-mail/:id` | Envía correo con GET | `POST` |
| `PATCH /usuarios/confirm/:id` | Recibe el id del usuario | `POST /me/terms` |

## Endpoints adicionales

| Endpoint | Versión | Para qué |
|---|---|---|
| `POST /auth/mobile/login`, `/refresh`, `/logout` | 1 | Sesión móvil |
| `GET /auth/sessions`, `DELETE /auth/sessions/{id}` | 1 | Dispositivos |
| `GET /me`, `PATCH /me/password`, `POST /me/terms` | 1 | Cuenta |
| `GET /home` | 1 | Avisos y documentos en una llamada |
| `GET /catalogos?version=` | 1 | Catálogos pequeños, solo si cambiaron |
| `GET /codigos-postales/{cp}` | 1 | Captura de domicilio |
| `GET /app/version` | 1 | Versión mínima |
| `GET /health` | 1 | Monitoreo |
| `POST /seguros/{id}/calculo` | 2 | Cálculo en el servidor (SEG-06) |
| `PUT /dispositivos/{id}/push` | 2 | Notificaciones |

## Orden sugerido

1. Formato de error, paginación y OpenAPI.
2. Autenticación móvil y `GET /me`.
3. Seguros y facturas: consulta y descargas.
4. Catálogos y códigos postales.
5. Solicitudes, clientes y beneficiarios.
