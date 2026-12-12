# 08. Inventario de módulos web

Todos los módulos del frontend con sus pantallas, reglas y endpoints. Las rutas de archivo son relativas a `frontend/src/app/(DashboardLayout)/`. El contrato de cada endpoint está en [09_INVENTARIO_API.md](09_INVENTARIO_API.md).

## Lectura rápida

"Permiso" es la clave que muestra el módulo en el menú. **No equivale a protección en el servidor:** solo usuarios, perfiles, bitácora y reportes comprueban el permiso en el API.

| Módulo | Ruta | Perfiles por defecto | Complejidad | ¿A la app? |
|---|---|---|---|---|
| Acceso | `/auth/*` | Público | Media | Versión 1 |
| Inicio | `/` | Todos | Baja | Versión 1 |
| Dashboard | `/dashboards` | 1 | Media | Versión 2 |
| Seguros | `/seguros`, `/seguros/detalles/[id]` | 1, 2, 3 | **Muy alta** | Versión 1 |
| Facturas | `/facturas`, `/facturas/detalles/[id]` | 1, 3 | Alta | Versión 1, consulta |
| Cotizaciones | `/cotizaciones` | 1, 2 | Alta | Versión 2 |
| Clientes base | `/catalogos/cliente-base` | 1, 2 | Baja | No |
| Clientes | `/catalogos/clientes`, `/catalogos/clientes/detalles/[slug]` | 1, 2, 3 | Alta | Versión 1 |
| Distribuidores | `/catalogos/distribuidores` | 1 | Baja | No |
| Comisionistas | `/catalogos/comisionistas` | 1 | Baja | No |
| Beneficiarios | `/catalogos/beneficiarios` | 1, 2, 3 | Alta | Versión 1 |
| Asegurados | `/catalogos/asegurados` | 1, 2 | Baja | No |
| Línea de transporte | `/configuracion/linea-transporte` | 1, 2 | Baja | No |
| Transportistas | `/configuracion/transportistas` | 1, 2 | Baja | No |
| Vehículos | `/configuracion/vehiculos` | 1, 2 | Baja | No |
| Traslados | `/configuracion/traslados` | 1, 2 | Baja | No |
| Empaques | `/configuracion/empaques` | 1, 2 | Baja | No |
| Imágenes del inicio | `/configuracion/home-img` | 1 | Baja | No |
| PDF del inicio | `/configuracion/home-pdf` | 1 | Baja | No |
| Usuarios | `/configuracion/usuarios` | 1, 2 | Media | No |
| Roles | `/configuracion/roles` | 1 | Media | No |
| Bitácora | `/configuracion/bitacora` | 1 | Media | No |
| Empresa | `/configuracion/empresa` | 1 | Media | No |
| Cuentas por cobrar | `/reportes/rep-cuentas-cobrar` | 1 | Media | Versión 2 |
| Reporte de clientes | `/reportes/rep-clientes-facturas` | 1 | Baja | No |
| Facturación anual | `/reportes/rep-facturacion-anual` | 1 | Baja | No |
| Comisiones a pagar | `/reportes/rep-comisiones-pagar` | 1 | Alta | No |
| Comisiones pagadas | `/reportes/rep-comisiones-pagadas` | 1 | Media | No |

Los perfiles por defecto son los del código. Un administrador puede cambiarlos desde Roles, por lo que producción puede diferir.

## Acceso

| Aspecto | Detalle |
|---|---|
| Objetivo | Iniciar sesión, recuperar contraseña y mantener la sesión |
| Pantallas | `/auth/login`, `/auth/forgot-password`, `/auth/reset-password` |
| Sin función | `/auth/register` es un formulario de plantilla que no envía nada (ARQ-04); `/auth/error` y `/auth/maintenance` son informativas |
| Componentes | `auth/authforms/*`, `auth/context/SessionProvider.tsx`, `middleware.ts`; cambio de contraseñas en `layout/vertical/header/components` |
| Procesos | Login, restaurar sesión, cierre por 401, recuperación por enlace y cambio de contraseña propia y de Safelink |
| Validaciones | Correo y contraseña obligatorios; contraseña nueva de 8 a 15 con mayúscula, número y especial |
| Endpoints | `auth/login`, `auth/me`, `auth/logout`, `usuarios/forgotPassword`, `usuarios/reset-password`, `usuarios/reset-password/validar`, `usuarios/mi-contrasena`, `usuarios/mi-contrasena-safelink` |
| Entidades | `usuarios`, `perfiles`, `bitacora` |
| Estados | Usuario activo o inactivo; primera vez |
| Móvil | Viable después de MOV-01. El cambio de contraseña de Safelink solo aplica a personal de SAC |

## Inicio

| Aspecto | Detalle |
|---|---|
| Objetivo | Avisos, carrusel, documentos y aceptación de términos |
| Componentes | `page.tsx`, `home/components/Carousel.tsx`, `modal-clientes-sin-asegurar.tsx`, `modal-facturas-adeudadas.tsx` |
| Procesos | Aceptar términos en el primer ingreso. Después de iniciar sesión se avisa una vez: clientes sin asegurar al personal de SAC, o facturas por pagar al perfil 3 |
| Endpoints | `home/img`, `home/pdf`, `usuarios/confirm/:id`, `dashboard/clientes-sin-asegurar`, `facturas/adeudos-cliente`, y los catálogos generales |
| Entidades | `home_img`, `home_pdf`, `usuarios`, `clientes`, `seguros`, `facturas` |
| Móvil | Viable. Conviene un solo endpoint de resumen |

## Dashboard

| Aspecto | Detalle |
|---|---|
| Objetivo | Indicadores de seguros, facturación y cobranza |
| Componentes | `dashboards/page.tsx`, tarjetas y tablas en `dashboards/components` |
| Procesos | Rango de fechas para categorías, clientes y mercancías; el resto es fijo |
| Validaciones | Fecha inicial no mayor a la final |
| Endpoints | Los de `dashboard/*`; `clientes-sin-asegurar` se usa en Inicio |
| Entidades | `seguros`, `facturas`, `facturas_pagos`, `clientes`, `comodities`, `beneficiarios`, `empresa` |
| Hallazgos | Ninguno pendiente (SEG-04 corregido) |
| Móvil | Viable con tarjetas. No mostrar a perfil 3 |

## Seguros

| Aspecto | Detalle |
|---|---|
| Objetivo | Capturar, certificar, calcular, facturar y consultar seguros de carga y contenedor |
| Pantallas | Listado con acciones y detalle |
| Componentes | `form-seguro-mercancia-safe`, `form-seguro-contenedor-safe`, `form-certificado-mercancia-safe`, `form-certificado-contenedor-safe`, `form-factura`, `form-enviar-certificado`, `modal-monitoreo-especializado`, `vista-previa-mercancia`, `vista-previa-contenedor` |
| Estados | 0 solicitud, 1 borrador, 2 certificado, 3 calculado, 4 facturado, 5 pagado |
| Endpoints | Los 17 de `seguros/*`; `cotizaciones/activas-*`, `clientes/seguros/:id`, `clientes/detalles/:id`, `facturas/seguros`, `facturas/solicitar-factura`, `facturas/download-zip/:id`, `comodities/*`, `puerto-aeropuerto/:id`, `ubicaciones-bienes/:id`, `buques`, `contenedores`, `estados/:id`, `sumas-aseguradas-contenedor` |
| Entidades | `seguros`, más 24 tablas de catálogos, clientes y facturas que une la consulta |
| Hallazgos | SEG-06, BD-01, BD-02, BD-07, VAL-01, VAL-02, VAL-03, VAL-05, VAL-07, ERR-03 a ERR-05 |

**Acciones del listado**

| Acción | Perfiles en pantalla | Estatus en pantalla | ¿Lo valida el servidor? |
|---|---|---|---|
| Fijar | Todos | Cualquiera | Solo propiedad |
| Ver borrador, vista previa y detalle | Todos | Cualquiera | Solo propiedad |
| Enviar a Safelink | SAC | 0 | No (ERR-05) |
| Certificar | SAC | 1 | No (VAL-07) |
| Editar | SAC | 0 y 1 | Sí, desde la fase 1 (BD-01) |
| Monitoreo satelital | SAC | 2, solo carga | Sí |
| Calcular | SAC | 2, o 3 sin factura | Sí, desde la fase 1 (SEG-06) |
| Enviar certificado por correo | SAC | Desde 2 | Solo propiedad |
| Descargar certificado | Todos | Desde 2 | Solo propiedad |
| Solicitar factura o facturar | SAC | 3, sin factura | No (BD-03) |
| Eliminar | SAC | 0 | No (BD-02) |

**Validaciones de carga, solo en pantalla**

| Grupo | Obligatorio |
|---|---|
| Siempre | Beneficiario, guía, fecha y hora de cobertura, fecha de llegada, transporte, embarque, GPS, traslado, país de origen del bien, origen y destino con país, estado y municipio, ubicación del bien, mercancía, tipo de mercancía, empaque, moneda, costo mínimo de 1, cliente y domicilio |
| Marítimo | Buque, viaje, puerto de carga y de descarga |
| Aéreo | Aeropuerto de carga y de descarga |
| Viaje redondo | País, estado y municipio de regreso |
| Contenedor asegurado | Número válido, tamaño, suma asegurada y tipo de carretera |
| Doble remolque | Lo mismo para el segundo contenedor |
| Incremental | Valor mínimo de 1 |
| Otros | Modelo no posterior al año actual; solicitud una hora antes; cliente no bloqueado; confirmar guía o contenedor repetido |

**Validaciones de contenedor, solo en pantalla:** beneficiario; guía, tipo, número, tamaño y suma por cada contenedor; fechas; carretera; origen y destino; ruta; transporte; ubicación del bien; buque, viaje y puertos si aplica; cliente no bloqueado y domicilio.

**Móvil:** viable por pasos. Es el módulo que más depende de mover reglas al servidor. Cálculo y certificación se dejan para la versión 2.

## Facturas

| Aspecto | Detalle |
|---|---|
| Objetivo | Timbrar, cobrar, cancelar y consultar facturas y complementos |
| Pantallas | Listado con selección múltiple y detalle |
| Componentes | `form-factura`, `form-solicitud-libre`, `form-complemento-pago`, `form-motivo-cancelacion`, `table-factura`, `table-solicitudes`, `table-conceptos`, `table-pagos` |
| Estados | 0 cancelada, 1 solicitud, 2 pendiente, 3 pagada |
| Procesos | Timbrar solicitud, factura libre, complemento de pago, marcar PUE, cancelar, eliminar solicitud y descargar ZIP |
| Validaciones | Método, forma, clave y uso de CFDI obligatorios; abono mayor a 0 y hasta el saldo; motivo de cancelación; conceptos de 1 a 50 |
| Roles en pantalla | Perfil 3: consulta, fija y descarga. SAC: todo lo demás |
| Endpoints | Los de `facturas/*`, excepto `download-pdf`, `download-xml`, `seguros` y `solicitar-factura`; además `clientes/detalles/:id` |
| Entidades | `facturas`, `factura_conceptos`, `facturas_pagos`, `seguros`, `clientes`, `empresa`, catálogos del SAT |
| Hallazgos | SEG-07, BD-03 a BD-05, VAL-02 |
| Móvil | Consulta y descargas. Timbrar, cancelar y cobrar se quedan en web |

## Cotizaciones

| Aspecto | Detalle |
|---|---|
| Objetivo | Cotizar carga, contenedor o ambos, generar el PDF y enviarlo |
| Componentes | `form-cotizacion`, `combo-agente` |
| Estados | 0 eliminada, 1 activa, 2 enviada, 3 procesada |
| Validaciones | Tipo, cliente, contacto y teléfono; en carga: mercancía, transporte, moneda, suma, cuota e importes; en contenedor: al menos los costos elegidos. Solo se envía si hay correo |
| Endpoints | Los de `cotizaciones/*`; los dos `activas-*` se usan en Seguros |
| Entidades | `cotizaciones`, `agentes_cotizacion`, `clientes`, `usuarios` |
| Hallazgos | BD-12, VAL-04, VAL-05, ERR-02 |
| Móvil | Versión 2, con cálculo en el servidor |

## Clientes

| Aspecto | Detalle |
|---|---|
| Objetivo | Datos fiscales, condiciones, domicilios, distribuidores y comisionistas |
| Pantallas | Listado y detalle |
| Componentes | `form-cliente`, `form-domicilio-cliente-c`, `form-distribuidor-cliente-c`, `form-comisionista-cliente-c` y sus tablas |
| Estados | 0 eliminado, 1 activo, 2 bloqueado |
| Validaciones | Cliente base (SAC), nombre, RFC con longitud y sin repetir, régimen, forma de pago, correo, domicilio completo, días de crédito desde 1 y cuotas no negativas |
| Roles en pantalla | Perfil 3: solo los suyos y sin bloqueo |
| Endpoints | `clientes/*`, `domicilio-cliente/*`, `distribuidor-cliente/*`, `comisionista-cliente/*`, `estados/:id`, `codigo-postal` |
| Entidades | `clientes`, `domicilio_cliente`, `distribuidor_cliente`, `comisionista_cliente`, `cliente_base` |
| Hallazgos | SEG-04, SEG-05, BD-06, REN-01, VAL-06 |
| Móvil | Consulta y alta para perfil 3, sin cuotas ni costos. Asignaciones, en web |

## Beneficiarios

| Aspecto | Detalle |
|---|---|
| Objetivo | Beneficiarios del seguro, sincronizados con Safelink |
| Componentes | `form-beneficiario` |
| Procesos | Alta con lectura de constancia fiscal, creación opcional de cliente base y cliente, deducible en Safelink y descarga de constancia |
| Validaciones | Cliente base, nombre, RFC y correo sin repetir, domicilio completo; si se copia como cliente, además régimen, forma de pago y condiciones |
| Endpoints | `beneficiarios/*`, `estados/:id`, `codigo-postal` |
| Entidades | `beneficiarios`, `cliente_base`, `clientes` |
| Hallazgos | SEG-04, SEG-05, BD-05, REN-01 |
| Móvil | Viable. Buen uso de la selección de archivos del teléfono |

## Catálogos sencillos

Misma estructura: tabla, formulario en ventana, alta, edición y baja. Desde la fase 1, el servidor solo permite modificarlos al personal (SEG-05).

| Módulo | Campos y validaciones | Endpoints | Entidad | Baja |
|---|---|---|---|---|
| Clientes base | Nombre | `cliente-base` | `cliente_base` | Lógica |
| Distribuidores | Nombre, cuota y costo mínimo no negativos | `distribuidores` | `distribuidores` | Lógica |
| Comisionistas | Nombre | `comisionistas` | `comisionistas` | Lógica |
| Asegurados | Nombre y predeterminado | `asegurados` | `asegurados` | Física; no el predeterminado |
| Línea de transporte | Nombre | `linea-transporte` | `linea_transporte` | Lógica |
| Transportistas | Nombre y monitoreo especializado | `transportistas` | `transportistas` | Lógica |
| Vehículos | Nombre | `vehiculos` | `vehiculos` | Lógica |
| Traslados | Nombre | `traslados` | `traslados` | Lógica |
| Empaques | Nombre | `empaques` | `empaques` | Lógica |

**Móvil:** solo lectura, como opciones de formularios.

## Imágenes y PDF del inicio

| Aspecto | Detalle |
|---|---|
| Objetivo | Administrar el carrusel y los documentos |
| Componentes | `form-img`, `form-pdf` |
| Validaciones | Nombre y archivo; máximo 5 MB |
| Endpoints | `home/img`, `home/pdf` |
| Entidades | `home_img`, `home_pdf` |
| Hallazgos | SEG-05, SEG-11 |
| Móvil | Solo se consumen en Inicio |

## Usuarios

| Aspecto | Detalle |
|---|---|
| Objetivo | Alta, edición, activación y filtros de usuarios |
| Componentes | `form-usuario` |
| Validaciones | Nombre, correo, contraseña segura, perfil y, para perfil 3, cliente base |
| Estados | 1 activo, 0 inactivo |
| Endpoints | `usuarios`, `usuarios/:id`, `perfiles`, `cliente-base` |
| Entidades | `usuarios`, `perfiles`, `cliente_base` |
| Hallazgos | SEG-02, SEG-04, SEG-17 |
| Móvil | No |

## Roles

| Aspecto | Detalle |
|---|---|
| Objetivo | Crear perfiles y elegir los módulos que ven |
| Validaciones | Nombre único; los perfiles del sistema no se renombran ni eliminan; los permisos del administrador son fijos |
| Endpoints | `perfiles`, `perfiles/modulos`, `perfiles/:id` |
| Entidades | `perfiles`, `usuarios` |
| Móvil | No; la app recibe los permisos en `auth/me` |

## Bitácora

| Aspecto | Detalle |
|---|---|
| Objetivo | Consultar acciones, errores e inicios de sesión |
| Componentes | `detalle-bitacora` |
| Validaciones | Rango de fechas; sin rango, 30 días |
| Endpoints | `bitacora` |
| Entidades | `bitacora`, `usuarios`, `conceptos_bitacora` |
| Móvil | No |

## Empresa

| Aspecto | Detalle |
|---|---|
| Objetivo | Datos fiscales, IVA, costos, porcentajes de comisión, días de aviso y costo del monitoreo |
| Validaciones | Datos fiscales y domicilio obligatorios; RFC por longitud; importes |
| Endpoints | `empresa`, `empresa/:id`, `codigo-postal` |
| Entidades | `empresa` |
| Hallazgos | SEG-05, ARQ-06, REN-01 |
| Móvil | No. La app no debe recibir costos ni porcentajes |

## Reportes

Todos comprueban el permiso en el servidor y calculan allí. Son la mejor referencia de cómo construir los demás módulos.

| Reporte | Qué muestra | Acciones | Endpoints | Validaciones |
|---|---|---|---|---|
| Cuentas por cobrar | Saldo por cliente y facturas con vencimiento | Enviar estado de cuenta | `reportes/cuentas-cobrar/*` | Correos adicionales válidos |
| Clientes | Facturas y monto por cliente | Filtros | `reportes/clientes-facturas` | Fechas y estatus |
| Facturación anual | Facturado por mes | Elegir año | `reportes/facturacion-anual` | Año no futuro |
| Comisiones a pagar | Comisión por seguro y beneficiario | Procesar pago | `reportes/comisiones-pagar/*` | Al menos un beneficiario, fechas y totales sin cambios |
| Comisiones pagadas | Historial de pagos | Filtros | `reportes/comisiones-pagadas/*` | Igual |

Entidades: `facturas`, `clientes`, `cliente_base`, `seguros`, `distribuidores`, `comisionistas`, sus asignaciones, `comision_pagada` y `empresa`.

## Páginas sin uso en el sistema

| Ruta | Origen | Acción sugerida |
|---|---|---|
| `/auth/register` | Plantilla, pública | Retirar (ARQ-04) |
| `/icons/solar`, `/icons/tabler` | Plantilla, fuera del middleware | Retirar (ARQ-04) |
