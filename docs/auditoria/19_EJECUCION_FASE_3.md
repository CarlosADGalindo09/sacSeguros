# 19. Ejecución de la fase 3 (avance)

Fecha: 11 de diciembre de 2026. Las correcciones están en el código local, **sin publicar**. No se tocó producción ni se modificó el esquema de ninguna base real. Los scripts SQL se ejecutaron solo contra la base local de pruebas, y la revisión del esquema solo leyó la base local de desarrollo.

## Situación

| Tema | Situación |
|---|---|
| Configuración validada al arrancar (INF-05) | Terminado, con pruebas |
| Encabezados de seguridad del frontend (SEG-19) | Terminado, comprobado con el frontend compilado |
| Punto de salud (INF-04) | Listo; falta el monitor externo |
| Verificación automática (INF-03) | Archivo listo; falta subirlo y activar la regla en GitHub |
| Revisión del esquema antes de publicar (BD-08, BD-13) | Herramienta lista; falta ejecutarla contra producción |
| Índices (BD-10) y folio único (BD-12) | Preparados; se aplican después del `EXPLAIN` con volumen real |
| Punto flotante (BD-11) y llaves foráneas (BD-09) | Esperan el diagnóstico de producción |
| Guía del servidor (INF-01) | Borrador; falta compararla con el servidor real |

## Hallazgos nuevos durante la fase

- **Un cambio de tipo o de longitud borra datos.** Se confirmó en el código de TypeORM 0.3.31 que, en MySQL y MariaDB, `synchronize` aplica un cambio de tipo o de longitud de columna borrando la columna y creándola de nuevo. Por eso BD-11 (punto flotante a DECIMAL) no puede hacerse cambiando la entidad mientras `synchronize` esté activo.
- **Un índice creado a mano se borra al arrancar** si no está declarado en la entidad. Por eso los índices de BD-10 se declaran como manuales (`synchronize: false`).
- **137 `ALTER TABLE` en cada arranque.** La conexión se declara como `mysql` y la base local es MariaDB: TypeORM lee mal los valores por omisión y en cada arranque repite un `ALTER TABLE ... CHANGE` por cada columna que acepta NULL, aunque no cambie nada. Con `TIPO_DB=mariadb` desaparecen. **Pendiente de verificación:** si producción también es MariaDB, hoy le ocurre lo mismo.
- **Pendiente de verificación:** al crear el borrador en Safelink (`genDraft`) se envía `API_KEY_PRUEBAS_SAFELINK`, mientras el resto de las llamadas usan `API_KEY_SAFELINK`. Puede ser lo que pide Safelink; no se cambió.

## Qué cambia

| Para quién | Cambio |
|---|---|
| Quien publica | El backend no arranca si falta una variable obligatoria y dice cuál. `node dist/scripts/revisar-entorno.js` lo revisa antes de publicar |
| Quien publica | `node dist/scripts/revisar-esquema.js` muestra el SQL que el arranque aplicaría y marca con `[BORRA]` lo que elimina datos |
| Quien vigila el sistema | `GET /api/health` responde 200 o 503 según la base de datos |
| Usuarios | Ningún cambio visible. Ninguna página ajena puede mostrar el sistema dentro de un iframe |

Variables nuevas, todas opcionales: `PUERTO_DB`, `CONEXIONES_DB`, `SINCRONIZAR_ESQUEMA` y `TIPO_DB` (en [backend/.env.example](../../backend/.env.example)). Ninguna cambia el comportamiento si no se define.

## Correcciones

| ID | Prioridad | Hallazgo | Evidencia | Plan | Situación |
|---|---|---|---|---|---|
| BD-08 | P1 | El esquema se sincroniza solo al arrancar | Confirmado en código | Fase 3 | Parcial |
| INF-01 | P1 | La infraestructura de producción no está documentada ni versionada | Pendiente de verificación | Fase 3 | Parcial |
| BD-09 | P2 | Sin llaves foráneas ni relaciones | Confirmado en código | Fase 3 | Pendiente de diagnóstico |
| BD-10 | P2 | Faltan índices en columnas consultadas con frecuencia | Confirmado en código | Fase 3 | Preparado |
| BD-11 | P2 | Importes guardados en punto flotante | Confirmado en código | Fase 3 | Pendiente de diagnóstico |
| BD-13 | P2 | Esquema local distinto de las entidades y tablas sin uso | Confirmado en código | Fase 3 | Parcial |
| INF-03 | P2 | Cambios directos a main sin revisión ni verificación automática | Confirmado en código | Fase 3 | Parcial |
| INF-04 | P2 | Sin punto de salud, métricas ni alertas | Confirmado en código | Fase 3 | Parcial |
| INF-05 | P2 | Configuración sin validar al arrancar | Confirmado en código | Fase 3 | **Corregido en fase 3** |
| INF-06 | P2 | Archivos guardados en el disco del servidor y `uploads` sin excluir de git | Confirmado en código | Fase 3 | Parcial |
| SEG-19 | P2 | Encabezados de seguridad del frontend no configurados en el repositorio | Pendiente de verificación | Fase 3 | **Corregido en fase 3** |

### Detalle

| ID | Archivos principales |
|---|---|
| INF-05 | [validar-entorno.ts](../../backend/src/config/validar-entorno.ts), [revisar-entorno.ts](../../backend/src/scripts/revisar-entorno.ts), [app.module.ts](../../backend/src/app.module.ts) |
| BD-08, BD-13 | [esquema.ts](../../backend/src/config/esquema.ts), [revisar-esquema.ts](../../backend/src/scripts/revisar-esquema.ts) |
| BD-10, BD-12 | Entidades de seguros, facturas, facturas_pagos, bitácora y cotizaciones; [02_indices.sql](../../backend/sql/fase3/02_indices.sql), [03_explain.sql](../../backend/sql/fase3/03_explain.sql) |
| BD-09, BD-11, BD-13 | [01_diagnostico.sql](../../backend/sql/fase3/01_diagnostico.sql) (solo lectura) |
| INF-04 | [salud.controller.ts](../../backend/src/salud/salud.controller.ts) |
| INF-03 | [.github/workflows/verificacion.yml](../../.github/workflows/verificacion.yml) |
| INF-01 | [GUIA_DEL_SERVIDOR.md](../servidor/GUIA_DEL_SERVIDOR.md), [nginx.conf.ejemplo](../servidor/nginx.conf.ejemplo), [ecosystem.config.js.ejemplo](../servidor/ecosystem.config.js.ejemplo) |
| INF-06 | [backend/.gitignore](../../backend/.gitignore) |
| SEG-19 | [next.config.mjs](../../frontend/next.config.mjs) |

## Pruebas

| Prueba | Resultado |
|---|---|
| Validación del `.env` (faltantes, direcciones, números, ambiente, tipo de base) | 4 unitarias pasan |
| El backend compilado no arranca sin `URL_SICOFI` | Se detiene y nombra la variable |
| Punto de salud con base disponible y caída | Pasa (200 y 503, sin detalles internos) |
| Los tres scripts SQL corren en la base de pruebas; el arranque no crea ni borra los índices manuales; un folio repetido ya no entra | Pasa. Sin las declaraciones en la entidad falla, porque el arranque querría borrar los índices |
| Todas las suites con `TIPO_DB` por omisión y con `mariadb` | 49 unitarias y 182 completas pasan |
| Encabezados del frontend compilado | Presentes; sin `X-Powered-By` |
| Build de backend y frontend; `npm audit --omit=dev --audit-level=critical` | Correctos |

**Sin probar todavía:** la verificación automática en GitHub (no se ha subido) y todo lo que depende del servidor real.

## Para ti, en orden

1. Ejecutar en una copia de producción (o en producción, fuera de horario, porque solo lee) [01_diagnostico.sql](../../backend/sql/fase3/01_diagnostico.sql) y `revisar-esquema.js`, y compartir el resultado sin contraseñas. Con eso se deciden BD-09, BD-10, BD-11, BD-12 y BD-13.
2. Si el servidor es MariaDB, agregar `TIPO_DB=mariadb` al `.env` del backend, después de comprobar con `revisar-esquema.js` que desaparecen las sentencias redundantes.
3. Completar las casillas pendientes de la [guía del servidor](../servidor/GUIA_DEL_SERVIDOR.md).
4. Al subir los cambios, activar en GitHub la regla de `main` descrita en la guía (sección 8).
5. Dar de alta `/api/health` en un monitor externo.
