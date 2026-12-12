# 17. Ejecución de las fases 0 y 1

Fecha: 11 de diciembre de 2026. Las correcciones están en el código local, **sin publicar**. No se tocó producción, no se llamó a Safelink ni a SICOFI y no se instalaron ni actualizaron paquetes.

## Situación

| Tema | Situación |
|---|---|
| Correcciones de código de la fase 1 | Terminadas, con pruebas |
| Base exclusiva de pruebas y proveedores simulados | Terminado |
| Rotar el secreto de sesión (SEG-03) | **Pendiente en el servidor** |
| Retirar credenciales de producción del equipo (SEG-23) | **Pendiente en el equipo de desarrollo** |
| Llaves de Safelink (ERR-04) | **Pendiente en el servidor** |
| Respaldo y restauración (INF-02) | **Pendiente en el servidor** |
| Consultas de solo lectura en producción | **Pendiente en el servidor** |

## Qué cambia para cada usuario

| Usuario | Cambio visible |
|---|---|
| Cliente (perfil 3) | Ve las cuotas y costos de sus clientes sin poder cambiarlos; en los clientes que da de alta quedan en 0 hasta que SAC los define. Ya no agrega ni quita distribuidores ni comisionistas. Ya no puede llegar a datos de otros clientes ni a acciones de SAC llamando directo al API |
| PERSONAL SAC (perfil 2) | Ya no puede modificar administradores ni cambiar su propio perfil |
| Todo el personal | Desde que el seguro está certificado, Editar abre una ventana que solo corrige vehículo, chofer y segundo beneficiario |
| Todo el personal | Si un costo cambió mientras tenía abierta la ventana de cálculo, se le pide volver a calcular |

## Correcciones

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

### Detalle

| ID | Archivos principales |
|---|---|
| SEG-01, SEG-08 | `auth.controller.ts`, `auth.service.ts`; se eliminaron `register-auth.dto.ts` y el módulo `proceso` (se conserva su entidad) |
| SEG-02 | [usuarios.service.ts](../../backend/src/usuarios/usuarios.service.ts) |
| SEG-04, SEG-05, SEG-07 | [solo-personal.guard.ts](../../backend/src/auth/solo-personal.guard.ts), [acceso-cliente.guard.ts](../../backend/src/auth/acceso-cliente.guard.ts) y los controladores |
| SEG-06 | [calculo-costos.ts](../../backend/src/seguros/utils/calculo-costos.ts), [save-calculo.dto.ts](../../backend/src/seguros/dto/save-calculo.dto.ts), `seguros.service.ts` y los dos formularios de certificado |
| BD-01 | `seguros.service.ts` (`update` y `updateDatosComplementarios`), [update-datos-complementarios.dto.ts](../../backend/src/seguros/dto/update-datos-complementarios.dto.ts), la página de seguros y [form-datos-complementarios.tsx](../../frontend/src/app/%28DashboardLayout%29/seguros/components/form-datos-complementarios.tsx) |
| BD-06 | [domicilio-cliente.service.ts](../../backend/src/domicilio-cliente/domicilio-cliente.service.ts) |
| SEG-23 | [backend/.env.example](../../backend/.env.example), [frontend/.env.example](../../frontend/.env.example) |

Los permisos por módulo siguen controlando solo el menú. La nueva protección separa al cliente (perfil 3) del personal; no limita al personal entre sí.

También se corrigió un error menor de pantalla: al eliminar un domicilio, comisionista o distribuidor de un cliente, la lista se recargaba con un id equivocado.

## Pruebas

| Prueba | Antes | Después |
|---|---|---|
| Matriz de acceso (perfiles 1, 2, 3 y sin sesión) | 73 de 85 fallaban | 92 de 92 pasan |
| Datos de Safelink, importes, domicilios y datos complementarios | Al quitar las correcciones de BD-01 y BD-06 fallan 6 | 25 de 25 pasan |
| Decisiones del 11 de diciembre (cuotas, distribuidores, comisionistas, factura) | Al quitar las correcciones fallan 5 | Pasan |
| Unitarias: cálculo y términos y condiciones | — | 30 de 30 pasan |
| Compilación de backend y frontend | Correcta | Correcta |

La prueba del cálculo compara el servidor con una copia de la fórmula que tenía la pantalla en 5,000 combinaciones: los importes son idénticos. **Falta** comprobarlo con casos reales elegidos por SAC y recorrer a mano las pantallas con un usuario de cada perfil.

Para ejecutarlas, dentro de `backend`:

```bash
npm test
npm run test:e2e
```

Las pruebas completas crean y vacían la base local `sac_pruebas`. Se detienen si la base no termina en `_pruebas` o no es local, y bloquean el correo. Safelink se simula en el propio equipo; SICOFI apunta a una dirección que no existe. La respuesta completa de SICOFI se simulará al corregir la facturación en la fase 2.

## Pendientes en el servidor

Hazlos en este orden.

### 1. Respaldo (INF-02)

Antes de publicar, copia la base, `uploads` y `storage/constancias-fiscales`, y comprueba que la copia se puede restaurar en otra base.

```bash
mysqldump --single-transaction --routines -u USUARIO -p BASE > sac_respaldo.sql
tar -czf sac_archivos.tar.gz uploads storage
mysql -u USUARIO -p -e "CREATE DATABASE sac_restauracion"
mysql -u USUARIO -p sac_restauracion < sac_respaldo.sql
```

Compara el número de seguros, facturas y clientes entre ambas bases y elimina la copia al terminar.

### 2. Consultas de solo lectura

Ejecuta las del documento [06_AUDITORIA_BASE_DE_DATOS.md](06_AUDITORIA_BASE_DE_DATOS.md), sección "Integridad de los datos locales". La de BD-01 debe dar 0. Si no, los números de operación perdidos se recuperan de un respaldo o de Safelink.

### 3. Llaves de Safelink (ERR-04)

En la carpeta del backend. No muestra ningún valor:

```bash
node -e "require('dotenv').config();console.log(process.env.API_KEY_PRUEBAS_SAFELINK===process.env.API_KEY_SAFELINK?'iguales':'DISTINTAS')"
```

Si son distintas, pregunta a Safelink si la de pruebas crea borradores en el ambiente real.

### 4. Publicar

Publica backend y frontend **al mismo tiempo**: el cálculo cambió el contrato de `save-calculos` y la versión anterior de la pantalla recibiría un error 400. Estas correcciones no cambian tablas ni columnas.

### 5. Rotar el secreto de sesión (SEG-03)

1. Genera uno nuevo para producción: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.
2. Ponlo como `SECRET_JWT` en el `.env` del backend **y** del frontend.
3. Vuelve a compilar el frontend, porque el valor queda incluido en el middleware, y reinicia ambos.

Todas las sesiones se cierran; conviene hacerlo fuera de horario, junto con la publicación. Desarrollo debe usar otro secreto distinto.

### 6. Credenciales en el equipo de desarrollo (SEG-23)

Pasa a un gestor de contraseñas los valores de producción que están comentados en `backend/.env` y bórralos del archivo.

## Decisiones del 11 de diciembre de 2026

| Tema | Decisión | Cómo quedó |
|---|---|---|
| Editar un seguro certificado | Solo los campos que no cambian el tipo de seguro ni los cálculos | Se corrigen placas, marca, color, serie, modelo, motor, chofer y segundo beneficiario (en contenedor, solo el segundo beneficiario). Esos datos no se mandan a Safelink ni entran en el cálculo. Todo lo demás sigue bloqueado, incluidas las observaciones, la guía y la ruta, porque sí van a Safelink y el certificado dejaría de coincidir |
| Cuotas y costos de los clientes del perfil 3 | Solo puede verlos | El servidor conserva los valores guardados al editar y pone 0 al dar de alta (también desde beneficiarios); con 0 se aplican los costos de la empresa. Tampoco agrega ni quita distribuidores, porque el distribuidor fija el costo mínimo de carga |
| Solicitud de factura por el perfil 3 | No por ahora | Bloqueada en el servidor. Para habilitarla basta quitar `SoloPersonalGuard` de `solicitar-factura` en [facturas.controller.ts](../../backend/src/facturas/facturas.controller.ts); ya está limitada a sus propios seguros |
| Comisionistas de los clientes del perfil 3 | Solo el personal de SAC los agrega o quita | Bloqueado en el servidor y ocultos los botones; el perfil 3 los sigue consultando |

## Corrección a la auditoría

Se retiró un hallazgo de prioridad P2 que era falso: decía que el dashboard omite el último día del periodo. El controlador ya agrega la hora final del día.
