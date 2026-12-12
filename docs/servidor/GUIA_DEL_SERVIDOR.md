# Guía del servidor de SAC

Escrito para: la persona que instala, publica o recupera el servidor de producción de SAC.

> **Estado:** esta guía se armó con lo que se sabe del código (INF-01). Lo marcado con **[COMPROBAR]** depende del servidor real y no se pudo revisar. Al comprobarlo, corrige esta guía y guarda aquí la configuración real, sin contraseñas.

## 1. Qué corre en el servidor

| Pieza | Qué es | Puerto local |
|---|---|---|
| Nginx | Recibe HTTPS y reparte: `/api` al backend, lo demás al frontend | 80 y 443 |
| Backend | NestJS (`backend/dist/main.js`) | 4000 (`PORT`) |
| Frontend | Next.js (`next start`) | 3000 |
| Base de datos | MySQL o MariaDB **[COMPROBAR: cuál y qué versión]** | 3306 (`PUERTO_DB`) |
| PM2 | Mantiene vivos backend y frontend **[COMPROBAR]** | — |
| Chromium | Lo usa el backend para generar los PDF de cotización | — |

Dominio: `sacseguros.cloud` (lo menciona `backend/src/main.ts`).

## 2. Requisitos

- Node.js **22.14.0**: es la versión con la que se prueba y la que usa la verificación automática.
- MariaDB 11.4 o MySQL 8. Las pruebas usan MariaDB 11.4.
- Chromium del sistema. El backend lo busca en `CHROME_PATH` o en `/usr/bin/chromium`.
- Nginx y certbot (Let's Encrypt).
- PM2: `npm install -g pm2`.

## 3. Instalación desde cero

```bash
git clone https://github.com/CarlosADGalindo09/sacSeguros.git sac
cd sac/backend  && npm ci && cp .env.example .env   # llenar el .env (sección 4)
npm run entorno:revisar                               # dice si falta alguna variable
npm run build
cd ../frontend  && npm ci && cp .env.example .env    # NEXT_PUBLIC_API_URL=https://sacseguros.cloud/api
npm run build
```

Base de datos: crea la base vacía y un usuario con permisos solo sobre ella. Con `SINCRONIZAR_ESQUEMA` activo (valor por omisión), el primer arranque crea las tablas. Para recuperar el servidor, restaura el último respaldo (sección 7) en lugar de empezar vacío.

Procesos: copia [ecosystem.config.js.ejemplo](ecosystem.config.js.ejemplo) como `ecosystem.config.js`, ajusta las rutas y ejecuta `pm2 start ecosystem.config.js && pm2 save && pm2 startup`.

Nginx: toma [nginx.conf.ejemplo](nginx.conf.ejemplo) como base y ejecuta `certbot --nginx -d sacseguros.cloud`.

## 4. Variables de entorno

La lista completa está en [backend/.env.example](../../backend/.env.example) y [frontend/.env.example](../../frontend/.env.example).

- El backend **no arranca** si falta una variable obligatoria, y el mensaje dice cuál (INF-05). Antes de publicar, en el servidor, ejecuta `node dist/scripts/revisar-entorno.js`. Solo muestra nombres de variables, nunca valores.
- `NODE_ENV=production` en el backend: activa la cookie `Secure`.
- `TIPO_DB=mariadb` si el servidor es MariaDB (ver BD-08 en la sección 6).
- `SECRET_JWT` solo va en el backend. Bórralo del `.env` del frontend (SEG-18).
- Cada ambiente usa sus propios secretos. No copies el `.env` de desarrollo.

## 5. Monitoreo

- `GET https://sacseguros.cloud/api/health` responde 200 con `{"estado":"ok","baseDatos":"ok"}`. Si la base no contesta en 3 segundos responde 503. No requiere sesión ni muestra datos internos.
- Da de alta esa dirección en un monitor externo (UptimeRobot, Uptime Kuma o similar) con revisión cada minuto y aviso por correo o mensaje. **[PENDIENTE: elegir servicio y quién recibe los avisos]**
- Registros: `pm2 logs sac-backend`.

## 6. Publicar una versión

1. **Verificación automática:** el cambio debe tener la verificación en verde en GitHub (sección 8).
2. **Respaldo** de la base y de las carpetas de archivos (sección 7).
3. `git pull`, luego `npm ci && npm run build` en backend y frontend.
4. `node dist/scripts/revisar-entorno.js`: no debe mostrar errores.
5. **Revisar el esquema (BD-08):** ejecuta `node dist/scripts/revisar-esquema.js --archivo cambios.sql`. Muestra el SQL que el backend ejecutaría al arrancar, sin ejecutarlo.
   - "Sin diferencias": continúa.
   - Sentencias sin `[BORRA]` (tablas o columnas nuevas): revísalas y continúa.
   - **Alguna sentencia `[BORRA]`: no publiques.** Un cambio de tipo o de longitud se aplica borrando la columna y creándola de nuevo, y **sus datos se pierden**. Pide un `ALTER TABLE ... MODIFY` revisado y aplícalo a mano, después del respaldo.
6. `pm2 restart sac-backend sac-frontend`.
7. Comprueba que `/api/health` responde 200 y entra al sistema.

**Recomendación (BD-08):** cuando el procedimiento anterior sea costumbre, pon `SINCRONIZAR_ESQUEMA=false` en producción. Así el backend nunca modifica la base al arrancar y cada cambio de esquema se aplica a mano con su SQL revisado.

## 7. Respaldos

**[COMPROBAR: si hoy existe un respaldo automático; es INF-02 del documento 17]**

Se respaldan tres cosas:

| Qué | Dónde |
|---|---|
| Base de datos | `mysqldump --single-transaction --routines NOMBRE_BASE` |
| Constancias fiscales | `backend/storage/` |
| Imágenes y PDF del inicio | `backend/uploads/` (excluida de git, INF-06) |

Guarda los respaldos fuera del servidor, por ejemplo en otro proveedor o en almacenamiento de objetos, y ensaya restaurarlos al menos una vez.

## 8. Verificación automática (INF-03)

[.github/workflows/verificacion.yml](../../.github/workflows/verificacion.yml) compila, ejecuta las pruebas (con una base MariaDB temporal) y revisa las dependencias en cada pull request y en cada push a `main`. Para que `main` solo reciba cambios verificados, en GitHub entra a *Settings → Branches → Add rule*, elige `main`, activa *Require a pull request before merging* y *Require status checks to pass* y selecciona `backend` y `frontend`.

## 9. Pendiente de comprobar en el servidor

- [ ] Motor y versión de la base de datos (`SELECT VERSION();`).
- [ ] Configuración real de Nginx, PM2 y del certificado; guardarlas aquí sin secretos.
- [ ] Usuario del sistema con el que corren los procesos (no debe ser root).
- [ ] Firewall: solo 22, 80 y 443 abiertos; 3000, 4000 y 3306 solo locales.
- [ ] Respaldo automático y prueba de restauración.
- [ ] Ejecutar `backend/sql/fase3/01_diagnostico.sql` y `revisar-esquema.js` contra producción (BD-13) y compartir el resultado.
