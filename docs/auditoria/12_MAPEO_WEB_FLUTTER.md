# 12. Mapeo de la web a Flutter

Qué pasa con cada módulo web en la app. Los nombres de pantallas y modelos son propuestas. Los endpoints `/api/v1` **no existen todavía**; la columna "Hoy" muestra el que sí existe.

## Matriz general

| Módulo web | Destino | Pantallas en la app | Permisos | Qué falta en el servidor |
|---|---|---|---|---|
| Acceso | Versión 1 | Acceso, recuperar, términos, mi cuenta | Público y sesión | MOV-01, SEG-10, SEG-14 |
| Inicio | Versión 1 | Inicio con avisos y documentos | Todos | Endpoint de resumen |
| Seguros: consulta | Versión 1 | Listado, filtros, detalle, certificado | `/seguros` | REN-02, SEG-04 |
| Seguros: solicitud | Versión 1 | Asistente por pasos, borradores | `/seguros`, perfil 3 | VAL-01, VAL-02, MOV-02 |
| Seguros: certificar y calcular | Versión 2 | Revisión y cálculo | SAC | SEG-06, VAL-07, ERR-03 |
| Facturas: consulta | Versión 1 | Listado, detalle, pagos, descargas | `/facturas` | REN-02, SEG-04 |
| Facturas: timbrar, cancelar, cobrar | No aplica | — | — | — |
| Cotizaciones | Versión 2 | Listado, detalle, nueva, PDF | `/cotizaciones` | VAL-04, BD-12 |
| Clientes | Versión 1 | Listado, detalle, alta | `/catalogos/clientes` | SEG-04, SEG-05, REN-01 |
| Beneficiarios | Versión 1 | Listado, detalle, alta con constancia | `/catalogos/beneficiarios` | SEG-04, SEG-05, REN-01 |
| Dashboard | Versión 2 | Tablero resumido | `/dashboards` | Ninguno |
| Cuentas por cobrar | Versión 2 | Saldos y facturas por cliente | `/reportes/rep-cuentas-cobrar` | Paginación |
| Clientes base | No aplica | Solo filtro | — | — |
| Distribuidores | No aplica | — | — | — |
| Comisionistas | No aplica | — | — | — |
| Asegurados | No aplica | Opción de formulario | — | — |
| Línea de transporte, transportistas, vehículos, traslados, empaques | No aplica | Opciones de formulario | — | Catálogo con versión |
| Imágenes y PDF del inicio | No aplica | Se muestran en Inicio | — | — |
| Usuarios, roles, bitácora, empresa | No aplica | — | — | — |
| Reporte de clientes y facturación anual | No aplica | — | — | — |
| Comisiones a pagar y pagadas | No aplica | — | — | — |

"No aplica" significa que la tarea se queda en la web, por ser administrativa, tener efecto fiscal o necesitar pantalla grande.

## Acceso

| Web | Flutter | Hoy | Propuesto en v1 | Adaptación |
|---|---|---|---|---|
| `/auth/login` | `LoginScreen` | `POST /auth/login` | `POST /auth/mobile/login` | Devuelve tokens; biometría opcional |
| Sesión en cookie | `SessionNotifier` | `GET /auth/me` | `GET /me` | Tokens en almacenamiento seguro |
| — | Interceptor | No existe | `POST /auth/mobile/refresh` | Una renovación a la vez |
| Salir | Mi cuenta | `POST /auth/logout` | `POST /auth/mobile/logout` | Revoca el dispositivo y borra datos locales |
| `/auth/forgot-password` | `RecoverScreen` | `POST /usuarios/forgotPassword` | `POST /auth/password/forgot` | — |
| `/auth/reset-password` | `ResetScreen` | `POST /usuarios/reset-password` | `POST /auth/password/reset` | Abrir desde el enlace del correo |
| Cambiar contraseña | Mi cuenta | `PATCH /usuarios/mi-contrasena` | `PATCH /me/password` | Cierra otras sesiones |
| Contraseña Safelink | No aplica en versión 1 | `PATCH /usuarios/mi-contrasena-safelink` | — | Solo SAC |

**Modelos:** `Session`, `AppUser`, `Permission`. **Validaciones en la app:** correo, campos obligatorios y regla de contraseña.

## Inicio

| Web | Flutter | Hoy | Propuesto |
|---|---|---|---|
| Carrusel y PDF | Carrusel y lista de documentos | `GET /home/img`, `/home/pdf` | `GET /home` |
| Términos en el primer ingreso | `TermsScreen`, obligatorio | `PATCH /usuarios/confirm/:id` | `POST /me/terms` |
| Aviso de facturas, perfil 3 | Tarjeta en inicio | `GET /facturas/adeudos-cliente` | Incluido en `GET /home` |
| Aviso de clientes sin asegurar, SAC | Tarjeta en inicio | `GET /dashboard/clientes-sin-asegurar` | Incluido en `GET /home` |

**Modelos:** `HomeSummary`, `Banner`, `DocumentLink`, `DebtSummary`. Los avisos pasan de ventana emergente a tarjeta permanente.

## Seguros

| Web | Flutter | Hoy | Propuesto | Adaptación |
|---|---|---|---|---|
| Tabla con filtros | `InsuranceListScreen` | `GET /seguros`, `/seguros/:id` | `GET /seguros?page&estatus&q&desde&hasta` | Tarjetas, desplazamiento y filtros en hoja inferior |
| Detalle | `InsuranceDetailScreen` | `GET /seguros/detalles/:id` | `GET /seguros/{id}` | Secciones plegables |
| Descargar certificado | Visor y compartir | `GET /seguros/download-certificado-pdf/:id` | `GET /seguros/{id}/certificado` | Guardado privado |
| Enviar por correo | Hoja con destinatarios | `POST /seguros/send-certificado-email` | `POST /seguros/{id}/certificado/envios` | — |
| Fijar | Deslizar o menú | `GET /seguros/fijar/:id` | `PUT /seguros/{id}/fijado` | Recibe el valor, no alterna |
| Formulario de carga | `NewCargoWizard` | `POST /seguros/carga` | `POST /seguros/solicitudes-carga` | 6 pasos con borrador |
| Formulario de contenedores | `NewContainerWizard` | `POST /seguros/contenedor` | `POST /seguros/solicitudes-contenedor` | Un contenedor por tarjeta |
| Guía o contenedor repetido | Aviso al salir del campo | `GET /seguros/verify-*` | `GET /seguros/verificaciones?guia&contenedor` | — |
| Excel del borrador | No aplica | `GET /seguros/excel/:id` | — | Se queda en web |

**Pasos para carga:** 1. Cliente y beneficiario · 2. Transporte y unidad · 3. Ruta y fechas · 4. Mercancía e importe · 5. Contenedor, si aplica · 6. Revisión.

**Modelos:** `InsuranceSummary`, `InsuranceDetail`, `CargoRequest`, `ContainerRequest`, `ContainerNumber`, `Money`, `Route`, `InsuranceStatus`.

**Validaciones en la app:** formato del contenedor, obligatorios por paso, fechas e importe. El servidor repite todas.

**Permisos:** la app debe recibir las acciones disponibles por seguro, por ejemplo `["descargar", "enviar"]`, para no copiar las reglas de estatus.

## Facturas

| Web | Flutter | Hoy | Propuesto | Adaptación |
|---|---|---|---|---|
| Tabla | `InvoiceListScreen` | `GET /facturas`, `/facturas/:id` | `GET /facturas?page&estatus&q` | Tarjeta con saldo y vencimiento |
| Detalle | `InvoiceDetailScreen` | `GET /facturas/detalles/:id` | `GET /facturas/{id}` | Seguros, conceptos y pagos en pestañas |
| Seguros o conceptos | Pestaña | `GET /facturas/listar-facturas-solicitudes/:id`, `/conceptos/:id` | Incluidos en el detalle | — |
| Pagos | Pestaña | `GET /facturas/listar-pagos-facturas/:id` | `GET /facturas/{id}/pagos` | — |
| Descargar ZIP | Menú: PDF, XML o ZIP | `GET /facturas/download-pdf/:id`, `-xml`, `-zip` | `GET /facturas/{id}/archivos/{tipo}` | Los de PDF y XML ya existen |

**Modelos:** `InvoiceSummary`, `InvoiceDetail`, `InvoiceConcept`, `Payment`, `InvoiceStatus`. Sin validaciones de captura: es consulta.

## Clientes

| Web | Flutter | Hoy | Propuesto | Adaptación |
|---|---|---|---|---|
| Listado | `ClientListScreen` | `GET /clientes/:idUsuario` | `GET /clientes?page&q` | El servidor filtra por sesión |
| Detalle | `ClientDetailScreen` | `GET /clientes/detalles/:id` | `GET /clientes/{id}` | Sin cuotas ni costos para perfil 3 |
| Alta y edición | `ClientFormScreen` | `POST`, `PATCH /clientes` | Igual en v1 | Código postal por consulta |
| Domicilios | Sección | `GET /domicilio-cliente/:idCliente` | `GET /clientes/{id}/domicilios` | — |
| Distribuidores y comisionistas | No aplica | — | — | Interno |
| Bloquear | No aplica | `GET /clientes/bloqueo/:id` | — | Interno |

**Modelos:** `ClientSummary`, `ClientDetail`, `Address`, `Rfc`. **Decidido:** el perfil 3 ve las cuotas y costos de sus clientes, pero no los edita.

## Beneficiarios

| Web | Flutter | Hoy | Propuesto |
|---|---|---|---|
| Listado | `BeneficiaryListScreen` | `GET /beneficiarios/:idUsuario` | `GET /beneficiarios?page&q` |
| Alta | `BeneficiaryFormScreen` | `POST /beneficiarios` | Igual en v1, con `Idempotency-Key` |
| Leer constancia | Elegir PDF y confirmar datos | `POST /beneficiarios/constancia/leer` | Igual en v1 |
| Guardar y ver constancia | Detalle | `POST`, `GET /beneficiarios/:id/constancia` | Igual en v1 |
| Deducible en Safelink | No aplica | `GET /beneficiarios/deducible-safelink/:id` | Interno |

**Modelos:** `Beneficiary`, `TaxCertificateData`. Tomar foto de la constancia no funcionaría: el servidor solo interpreta PDF con texto.

## Cotizaciones (versión 2)

| Web | Flutter | Hoy | Propuesto |
|---|---|---|---|
| Tabla por tipo | `QuoteListScreen` | `GET /cotizaciones`, `/cotizaciones/:id` | `GET /cotizaciones?page&tipo` |
| Formulario | `QuoteFormScreen` | `POST`, `PATCH /cotizaciones` | El servidor calcula y regresa importes |
| Cliente o agente | Buscador | `GET /cotizaciones/agentes` | `GET /cotizaciones/agentes?q` |
| Vista previa | Visor PDF | `GET /cotizaciones/download-pdf/:id` | `GET /cotizaciones/{id}/pdf` |
| Enviar | Acción | `GET /cotizaciones/send-mail/:id` | `POST /cotizaciones/{id}/envios` |

## Dashboard y cuentas por cobrar (versión 2)

| Web | Flutter | Adaptación |
|---|---|---|
| Tarjetas y gráficas | `DashboardScreen` | Cinco indicadores y dos gráficas sencillas |
| Tablas | Listas cortas con "ver todas" | Máximo 10 elementos |
| Cuentas por cobrar | `ReceivablesScreen` | Cliente, saldo y vencidas; enviar estado de cuenta |

## Catálogos para formularios

| Catálogo | Filas locales | Estrategia |
|---|---|---|
| Transporte, embarque, carretera, moneda, contenedor, ubicación, régimen, forma de pago | Pocas | Descarga con versión; base local |
| Mercancías | 156 | Igual |
| Países y estados | 5,249 estados | Estados por país, con caché |
| Buques | 2,426 | Búsqueda en el servidor |
| Puertos y aeropuertos | 10,133 | Búsqueda en el servidor |
| Códigos postales | 156,836 | Consulta de un código (REN-01) |

## Componentes compartidos a construir

Tarjeta de estatus, importe con moneda, buscador con paginación, selector de fecha y hora, campo RFC, campo de contenedor, buscador de código postal, visor de PDF, estado vacío, error con número de seguimiento y aviso sin conexión.
