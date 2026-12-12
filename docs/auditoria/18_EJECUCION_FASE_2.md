# 18. Ejecución de la fase 2 (avance)

Fecha: 11 de diciembre de 2026. Las correcciones están en el código local, **sin publicar**. No se tocó producción, no se llamó a Safelink, SICOFI ni Resend reales, no se alteró el esquema de ninguna base. Los paquetes solo se actualizaron dentro de versiones compatibles (SEG-12), con tu autorización.

## Situación

| Tema | Situación |
|---|---|
| Integridad de facturación, seguros y cotizaciones | Terminada, con pruebas, salvo lo que espera una decisión |
| Tiempo límite de proveedores y correos rechazados | Terminado, con pruebas |
| Reglas de captura en el servidor (VAL-01) | Terminado, con pruebas |
| Puntos de seguridad de la fase 2 (SEG-09 a SEG-18) | SEG-10, 11, 15, 16, 17 y 18 terminados; SEG-14 parcial; SEG-09 se queda como está por decisión tuya |
| Decisiones del 11 de diciembre (cancelación, IVA de cotizaciones, dependencias) | Aplicadas, con pruebas |
| Dependencias (SEG-12) | Actualizaciones compatibles aplicadas; las que exigen cambio mayor quedan fuera |

## Qué cambia para cada usuario

| Usuario | Cambio visible |
|---|---|
| Todo el personal | Si dos personas (o un doble clic) timbran, certifican o envían a Safelink el mismo registro, la segunda recibe "Otra persona está procesando este registro en este momento" y no se repite la operación |
| Todo el personal | Cancelar un complemento de pago regresa el saldo de cada factura y el estatus de sus seguros |
| Todo el personal | Si Safelink o SICOFI no responden en 60 segundos, el aviso pide revisar antes de volver a intentarlo, porque la operación pudo haberse realizado |
| Todo el personal | Si el proveedor de correo rechaza un certificado o una cotización, se muestra el error y la cotización no se marca como enviada |
| Todo el personal | Al editar una carga o un contenedor, "viaje redondo" muestra lo que se guardó |
| Todo el personal | Una cotización integral aplicada a una carga queda ligada al seguro cuando se respetó la cuota |
| Todo el personal | Una factura con complementos de pago vigentes no se puede cancelar: el aviso pide cancelar primero los complementos |
| Todo el personal | Al cancelar una factura PUE pagada, su pago deja de contar en pagos y estados de cuenta |
| Quien cotiza | El IVA de la cotización es el configurado en la empresa, no un 16 % fijo |
| Todos | Después de 10 contraseñas incorrectas para el mismo correo en 15 minutos aparece "Demasiados intentos. Espera N minuto(s)" |
| Todos | Al cambiar la propia contraseña, las sesiones abiertas en otros equipos se cierran; la sesión actual sigue |
| Todo el personal | Un seguro con datos incompletos que llegue al servidor sin pasar por la pantalla responde 400 con la lista de lo que falta, sin llamar a Safelink |
| Quien da de alta usuarios | Ya no captura contraseña: el usuario nuevo recibe un correo con un enlace de 72 horas para definirla. La lista muestra "Sin contraseña" y un botón para reenviar el correo solo a esos usuarios |
| Usuario nuevo | Recibe "Bienvenido a SAC Seguros" con el botón "Definir mi contraseña"; si el enlace vence, puede pedir que se lo reenvíen o usar "¿Olvidaste tu contraseña?" |
| Quien edita el inicio | Un archivo que no sea JPG, PNG o PDF real se rechaza aunque tenga la extensión correcta |

## Correcciones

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

### Detalle

| ID | Archivos principales |
|---|---|
| BD-03, BD-04, BD-05 | [facturas.service.ts](../../backend/src/facturas/facturas.service.ts), [transaccion-con-bloqueo.ts](../../backend/src/utils/transaccion-con-bloqueo.ts) |
| BD-05 | [clientes.service.ts](../../backend/src/clientes/clientes.service.ts) |
| ERR-03 | [http-proveedores.ts](../../backend/src/utils/http-proveedores.ts), [throw-error.service.ts](../../backend/src/utils/throw-error.service.ts) y los servicios que llaman a Safelink y SICOFI |
| ERR-05, VAL-07, BD-02, BD-07, VAL-05 | [seguros.service.ts](../../backend/src/seguros/seguros.service.ts) |
| VAL-02 | [validar-arreglo.pipe.ts](../../backend/src/utils/validar-arreglo.pipe.ts), [seguros.controller.ts](../../backend/src/seguros/seguros.controller.ts), [facturas.controller.ts](../../backend/src/facturas/facturas.controller.ts) |
| VAL-03 | [form-seguro-mercancia-safe.tsx](../../frontend/src/app/%28DashboardLayout%29/seguros/components/form-seguro-mercancia-safe.tsx), [form-seguro-contenedor-safe.tsx](../../frontend/src/app/%28DashboardLayout%29/seguros/components/form-seguro-contenedor-safe.tsx) |
| BD-12 | [cotizaciones.service.ts](../../backend/src/cotizaciones/cotizaciones.service.ts) |
| ERR-02 | [respuesta-resend.ts](../../backend/src/utils/respuesta-resend.ts) y los servicios de correo de certificado, solicitud, cotización y cuenta nueva |
| VAL-04 | [cotizaciones.service.ts](../../backend/src/cotizaciones/cotizaciones.service.ts), [form-cotizacion.tsx](../../frontend/src/app/%28DashboardLayout%29/cotizaciones/components/form-cotizacion.tsx) |
| SEG-12 | `package-lock.json` de backend y frontend; `package.json` no cambió |
| VAL-01 | [validar-captura.ts](../../backend/src/seguros/utils/validar-captura.ts), [seguros.service.ts](../../backend/src/seguros/seguros.service.ts) |
| SEG-10 | [limitador-intentos.ts](../../backend/src/utils/limitador-intentos.ts), [auth.controller.ts](../../backend/src/auth/auth.controller.ts), [usuarios.controller.ts](../../backend/src/usuarios/usuarios.controller.ts) |
| SEG-11 | [archivos-home.ts](../../backend/src/home/archivos-home.ts), [home.controller.ts](../../backend/src/home/home.controller.ts) |
| SEG-14 | [huella-sesion.ts](../../backend/src/auth/huella-sesion.ts), [cookie-sesion.ts](../../backend/src/auth/cookie-sesion.ts), [jwt.strategy.ts](../../backend/src/auth/jwt.strategy.ts), [usuarios.controller.ts](../../backend/src/usuarios/usuarios.controller.ts) |
| SEG-15 | [registro-bitacora.ts](../../backend/src/bitacora/registro-bitacora.ts), [main.ts](../../backend/src/main.ts) |
| SEG-16 | [send-solicitud-mail.service.ts](../../backend/src/seguros/utils/send-solicitud-mail.service.ts) |
| SEG-17 | [password-pendiente.ts](../../backend/src/usuarios/password-pendiente.ts), [recuperar-password.service.ts](../../backend/src/usuarios/recuperar-password.service.ts), [usuarios.controller.ts](../../backend/src/usuarios/usuarios.controller.ts), [mail.service.ts](../../backend/src/usuarios/utils/mail.service.ts), pantalla de usuarios del frontend |
| SEG-18 | [middleware.ts](../../frontend/src/middleware.ts), [frontend/.env.example](../../frontend/.env.example) |

Se agregó la variable opcional `TIEMPO_LIMITE_PROVEEDOR_MS` a [backend/.env.example](../../backend/.env.example). Si no se define, se usan 60 segundos. También se agregó `TRUST_PROXY` (opcional): indica de qué proxies se acepta la IP real; por omisión, loopback y redes privadas, que cubre un nginx en el mismo servidor. `SECRET_JWT` se quitó del ejemplo del frontend.

## Pruebas

| Prueba | Con el código anterior | Con el código nuevo |
|---|---|---|
| Facturación: timbrado, solicitud, pagos, PUE, cancelación y tiempo límite de SICOFI | Fallan 13 de 15 | 15 de 15 pasan |
| Arreglos del API (VAL-02) | Fallan 4 de 5 | 5 de 5 pasan |
| Envío a Safelink, certificación y eliminación de seguros | Fallan 20 de 23 | 23 de 23 pasan |
| Cotización integral en carga, folio de cotización y alta de cliente con domicilio | Fallan las 4 | 4 de 4 pasan |
| Cancelación: complementos vigentes y PUE pagada | Fallan las 2 | 2 de 2 pasan |
| IVA de cotización con el de la empresa | Falla | Pasa |
| Unitarias: correos rechazados por Resend | La de cotización falla | 5 de 5 pasan |
| Reglas de captura (VAL-01): carga incompleta, contenedores todo o nada, cliente bloqueado, edición inválida | Fallan las 4 | 4 de 4 pasan, más 7 unitarias |
| Límite de intentos (SEG-10) | Fallan las 2 | 2 de 2 pasan |
| Archivos del inicio (SEG-11) | Fallan las 2 | 2 de 2 pasan |
| Sesión ligada a la contraseña (SEG-14) | Fallan las 2 | 2 de 2 pasan |
| Unitarias: IP de bitácora (SEG-15) y escape del correo (SEG-16) | Fallan 2 | Pasan |
| Cuenta nueva con enlace (SEG-17): alta, enlace de 72 horas, un solo uso, reenvío, perfiles, usuario inactivo y correo fallido | Con el código anterior el alta sin contraseña responde 400 y la ruta de reenvío no existe | 3 de 3 pasan |
| Middleware sin secreto (SEG-18), con el frontend compilado | — | Sin cookie, cookie inválida o vencida: al login; vigente: pasa |
| Todas las suites | — | 45 unitarias y 180 completas pasan |
| Compilación y `build` de producción de backend y frontend | Correcta | Correcta |
| PDF con puppeteer 25.19 y su Chrome | — | Se genera |

En cada caso se ejecutaron las pruebas nuevas contra el código anterior y se restauró después el código nuevo. Las pruebas usan la base local `sac_pruebas` y simulan Safelink, SICOFI y Resend en el propio equipo.

**Sin prueba automática:**

- BD-07, porque el alta de carga con dos remolques requiere el flujo completo de Safelink. Hay que probarla a mano en el ambiente de pruebas de Safelink.
- VAL-03, que es un cambio de pantalla. Hay que editar a mano un seguro que no sea redondo.
- **Falta** recorrer a mano las pantallas con Safelink y SICOFI de pruebas antes de publicar.

## Decisiones del 11 de diciembre de 2026

| Tema | Decisión | Cómo quedó |
|---|---|---|
| BD-04 | Complemento de pago (tipo 2, guardado con método PUE): se borran sus abonos y los seguros regresan a facturado | Se recalcula el saldo de cada factura PPD; sus seguros quedan en facturado, o en pagado si otros abonos cubren el total |
| BD-04 | Factura normal PUE pagada (tipo 1, de seguros): se borra su pago | Sus seguros quedan en calculado y sin factura, para volver a facturarse (confirmado) |
| Cancelación | Primero hay que cancelar los complementos de pago | 409 con el aviso, sin llamar a SICOFI |
| ERR-03 | Basta el aviso actual | Sin cambios |
| VAL-04 | El IVA se toma del configurado de la empresa | Calculado en el servidor al crear y al editar |
| SEG-12 | Actualizar siempre que sea compatible | Solo `npm audit fix`, sin `--force` |
| SEG-09 | La contraseña de Safelink se deja como está | Sin cambios |
| SEG-17 | Enlace para definir la contraseña, vigente 72 horas, con reenvío solo a quien no la ha definido | Implementado con pruebas |

**Nota sobre BD-04:** confirmaste que los seguros de una PUE pagada cancelada queden en calculado y sin factura, igual que con cualquier factura cancelada, para poder volver a facturarlos.

### Dependencias

| Proyecto | Paquete | Antes | Después |
|---|---|---|---|
| Backend | `@nestjs/platform-express` (multer, body-parser) | 11.2.7 | 11.2.12 |
| Backend | `puppeteer` | 25.1.0 | 25.19.0 |
| Backend | `fast-xml-parser` | 5.11.1 | 5.12.1 |
| Backend | `@nestjs/cli`, `ts-jest`, `typescript-eslint` (desarrollo) | — | Parches menores |
| Frontend | `next` | 15.5.28 | 15.5.29 |

`npm audit --omit=dev`: backend de 22 vulnerabilidades (1 crítica, 11 altas) a 10 (2 altas); frontend de 4 a 3. Quedan fuera por requerir un cambio mayor:

- `exceljs`: arrastra `unzipper`, `archiver` y `uuid`. npm propone bajarlo a la 3.4.0, lo que rompería la generación de Excel. Aquí solo se generan archivos, no se abren.
- `typeorm` 1.x: arrastra `glob` y `minimatch`, que solo se usan al cargar archivos al arrancar.
- `i18next` 27 y `next` 16: el `postcss` vulnerable viene dentro de Next y solo procesa el CSS propio al compilar.

**Antes de publicar:** en producción los PDF de cotización usan el Chromium del servidor (`CHROME_PATH` o `/usr/bin/chromium`), no el Chrome de puppeteer. Genera una cotización en PDF después de publicar; si falla, regresa `puppeteer` a 25.1.0.

## Siguiente

1. En el servidor, al publicar: quitar `SECRET_JWT` del `.env` del frontend y revisar `TRUST_PROXY` si el proxy no está en el mismo equipo.
2. Las fases 3 a 6 requieren tu autorización.
