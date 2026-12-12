# SAC · Backend

API de SAC hecha con NestJS 11, TypeORM y MySQL/MariaDB. Atiende la web (`../frontend`) y,
más adelante, la app móvil.

## Requisitos

- Node 22
- MySQL 8 o MariaDB, con una base para desarrollo y otra con sufijo `_pruebas` para las pruebas e2e

## Puesta en marcha

```bash
npm ci
cp .env.example .env   # llenar los valores; cada ambiente usa sus propios secretos
npm run entorno:revisar  # avisa si falta una variable obligatoria
npm run start:dev        # http://localhost:4000 (o el PORT del .env)
```

La documentación del API (Swagger) queda en `/api/docs` cuando `NODE_ENV` no es `production`.

## Comandos

| Comando | Para qué |
| --- | --- |
| `npm run start:dev` | Desarrollo con recarga |
| `npm run build` y `npm run start:prod` | Compilar y arrancar en producción |
| `npm test` | Pruebas unitarias |
| `npm run test:e2e` | Pruebas e2e contra la base `_pruebas` |
| `npm run esquema:revisar` | Muestra los cambios de tablas pendientes cuando `SINCRONIZAR_ESQUEMA=false` |
| `npm run entorno:revisar` | Revisa las variables del `.env` |

## Dónde está cada cosa

- `src/<módulo>/`: un módulo de Nest por área (seguros, facturas, cotizaciones, clientes…)
- `src/api/`: contrato común del API (paginación, respuesta v1, errores)
- `src/auth/`: sesión por cookie firmada, guards y roles
- `test/`: pruebas e2e
- `../docs/auditoria/`: auditoría, reglas de negocio y bitácora de cada fase
- `../docs/servidor/GUIA_DEL_SERVIDOR.md`: cómo se publica en el servidor
