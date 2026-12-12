# 07. Auditoría de infraestructura

El repositorio no contiene la configuración del servidor, ni automatización de despliegue, ni evidencia de respaldos o monitoreo. Eso no significa que no existan, sino que **no se pudieron revisar**. Este documento separa lo que se comprobó de lo que falta verificar.

## Hallazgos

| ID | Prioridad | Hallazgo | Evidencia | Plan | Situación |
|---|---|---|---|---|---|
| INF-01 | P1 | La infraestructura de producción no está documentada ni versionada | Pendiente de verificación | Fase 3 | Parcial |
| INF-02 | P1 | No hay evidencia de respaldos ni de restauración probada | Pendiente de verificación | Fase 1 | Pendiente en el servidor |
| INF-03 | P2 | Cambios directos a main sin revisión ni verificación automática | Confirmado en código | Fase 3 | Parcial |
| INF-04 | P2 | Sin punto de salud, métricas ni alertas | Confirmado en código | Fase 3 | Parcial |
| INF-05 | P2 | Configuración sin validar al arrancar | Confirmado en código | Fase 3 | **Corregido en fase 3** |
| INF-06 | P2 | Archivos guardados en el disco del servidor y `uploads` sin excluir de git | Confirmado en código | Fase 3 | Parcial |

## Lo que se comprobó

| Tema | Resultado |
|---|---|
| Contenedores, PM2 y Nginx | Sin archivos. Los comentarios del código mencionan Nginx y PM2 |
| Integración continua | No hay |
| Control de versiones | 57 commits directos a `main`, sin ramas ni PR |
| Variables de entorno | Fuera de git hoy. Antes se versionó `frontend/.env` (SEG-03). Hay `.env.example` en ambos proyectos desde la fase 1 |
| Cierre ordenado | Activado con `enableShutdownHooks` |
| Encabezados del API | Helmet activo |
| CORS | Un solo origen, tomado de `HOST_FRONTEND` |
| Archivos | Disco local: `uploads` es pública y `storage/constancias-fiscales`, privada |
| `netlify.toml` | Resto de plantilla; no corresponde a este proyecto |
| Versión de Node | Local 22.14. No está fijada en el repositorio |

## Pendiente de verificar en el servidor

| Tema | Qué revisar | Motivo |
|---|---|---|
| Respaldos | Frecuencia, ubicación, cifrado y última restauración | INF-02 |
| TLS | Vigencia, renovación automática y redirección a HTTPS | Cookie `Secure` |
| Firewall | Puertos 3306 y 4000 cerrados a internet | Evitar el acceso sin Nginx |
| Nginx | Tamaño máximo, compresión, límite de peticiones, `X-Forwarded-For` y encabezados | SEG-10, SEG-15, SEG-19 |
| Proceso | Usuario sin privilegios, reinicio automático y límite de memoria | Estabilidad |
| Base de datos | Usuario propio para SAC, sin permisos globales | Limitar daños |
| Registros | Rotación y tiempo de conservación | Disco |
| Variables | `NODE_ENV=production`, secreto propio y llaves de Safelink | SEG-03, ERR-04 |
| Instancias | Si hay más de una | Límites en memoria y archivos locales |

## Variables de entorno

Nombres usados por el código, sin valores:

| Uso | Variables |
|---|---|
| Servidor | `PORT`, `NODE_ENV`, `HOST_FRONTEND`, `HOST_BACKEND_IMG_EMAIL` |
| Base de datos | `HOST`, `USERNAME_DB`, `PASSWORD_DB`, `DATABASE` (el puerto 3306 está fijo en el código) |
| Sesión | `SECRET_JWT`, `HASH_SALT` |
| Safelink | `URL_API_SAFELINK`, `URL_LOGIN_API_SAFELINK`, `API_KEY_SAFELINK`, `API_KEY_PRUEBAS_SAFELINK`, `EMAIL_SAFELINK`, `PASSWORD_SAFELINK`, `ID_MY_SAFELINK`, `ID_CLIENTE_SAFELINK`, `ID_RAZON_SOCIAL_SAFELINK` |
| SICOFI | `URL_SICOFI`, `CORREO_SICOFI`, `PASSWORD_SICOFI` |
| Correo y PDF | `RESEND_API_KEY`, `EMAIL_PERSONAL_SAC`, `CHROME_PATH` |
| Frontend | `NEXT_PUBLIC_API_URL` y `SECRET_JWT` |

## Despliegue recomendado

```mermaid
flowchart LR
  A[Rama] --> B[PR]
  B --> C[Verificación:<br/>compilar, pruebas, auditoría]
  C --> D[main]
  D --> E[Ambiente de pruebas]
  E --> F{Aprobado}
  F -->|Sí| G[Respaldo de BD y archivos]
  G --> H[Producción]
  H --> I[Revisión de salud]
  I -->|Falla| J[Regresar a la versión anterior]
```

| Paso | Regla |
|---|---|
| Antes | Respaldo verificado y SQL de cambios de esquema revisado |
| Durante | Publicar una versión etiquetada; conservar la anterior |
| Después | Revisar salud, inicio de sesión, listado de seguros y descarga de un PDF |
| Regreso | Volver a la etiqueta anterior. Si cambió el esquema, aplicar el plan escrito para ese cambio |

**Cuidado con el regreso a una versión anterior:** con `synchronize: true`, arrancar código viejo puede borrar las columnas nuevas y sus datos (BD-08). Hoy no es seguro regresar sin respaldo.

## Ambientes

| Ambiente | Base de datos | Safelink y SICOFI | Esquema |
|---|---|---|---|
| Desarrollo | Local, con datos ficticios | Pruebas o simulados | Sincronización automática |
| Pruebas | Copia sin datos personales | Pruebas | Igual que producción |
| Producción | Propia | Reales | Cambios revisados |

## Monitoreo mínimo

- Ruta `GET /api/health` que revise proceso y base de datos.
- Aviso externo si el sitio o el API no responden.
- Alerta por aumento de errores 5xx, fallas de timbrado y fallas de Safelink.
- Alerta de disco por encima del 80 % y de respaldo fallido.
- Registro en JSON con identificador de petición, usuario, ruta, código y duración, sin datos sensibles.

## Respaldo

| Elemento | Frecuencia | Conservación |
|---|---|---|
| Base de datos | Diaria y antes de cada despliegue | 30 diarios, 12 mensuales |
| `storage/constancias-fiscales` y `uploads` | Diaria | Igual que la base de datos |
| Configuración del servidor, sin secretos | En cada cambio, en git | Historial |
| Secretos | Gestor de contraseñas | — |

Las copias deben estar fuera del servidor y cifradas, y probarse cada mes. Los plazos son una propuesta; la obligación fiscal de conservar los CFDI debe confirmarla contabilidad.

## Detalle

### INF-01 · P1 · La infraestructura de producción no está documentada ni versionada

**Estado:** Pendiente de verificación. **Categoría:** INFRASTRUCTURE. **Plan:** Fase 3. **Situación:** Parcial.

- **Avance:** Guía del servidor y ejemplos de Nginx y PM2 en docs/servidor, armados con lo que dice el código. Falta comparar con el servidor real (motor de base, Nginx, PM2, firewall, respaldos) y guardar ahí la configuración real.
- **Dónde:** Sin Dockerfile, configuración de PM2, Nginx ni CI en el repositorio; [main.ts:9-9,9](../../backend/src/main.ts#L9) (comentarios sobre Nginx y PM2)
- **Problema:** Solo hay pistas en comentarios: Nginx delante de frontend y backend en `sacseguros.cloud`. No se pudo revisar TLS, puertos, límites, compresión ni usuario del proceso.
- **Riesgo:** Recuperar el servidor depende de la memoria de una persona.
- **Consecuencias:** Caídas largas ante una falla del equipo.
- **Solución recomendada:** Versionar la configuración sin secretos y escribir una guía de instalación desde cero.
- **Cómo comprobarlo:** Reconstruir un ambiente previo siguiendo la guía.

### INF-02 · P1 · No hay evidencia de respaldos ni de restauración probada

**Estado:** Pendiente de verificación. **Categoría:** INFRASTRUCTURE. **Plan:** Fase 1. **Situación:** Pendiente en el servidor.

- **Avance:** Requiere acceso al servidor. Pasos en el documento 17.
- **Dónde:** Sin scripts ni documentación de respaldo en el repositorio; [app.module.ts:67](../../backend/src/app.module.ts#L67)
- **Problema:** No se sabe si existen copias de la BD, de `storage/constancias-fiscales` y de `uploads`.
- **Riesgo:** Con la sincronización automática y los borrados físicos, un error sería irreversible.
- **Consecuencias:** Pérdida de seguros, facturas y constancias.
- **Solución recomendada:** Respaldo diario cifrado fuera del servidor, copia previa a cada despliegue y restauración de prueba mensual. Incluir archivos, no solo la BD.
- **Cómo comprobarlo:** Restaurar la última copia en un ambiente aislado y contar registros.

### INF-03 · P2 · Cambios directos a main sin revisión ni verificación automática

**Estado:** Confirmado en código. **Categoría:** INFRASTRUCTURE. **Plan:** Fase 3. **Situación:** Parcial.

- **Avance:** Se agregó .github/workflows/verificacion.yml: compila, ejecuta pruebas unitarias y completas con una base MariaDB temporal, hace el build y revisa dependencias en cada pull request y push a main. Falta activar en GitHub la regla que exige la verificación en main y trabajar con ramas; aún no se ha ejecutado en GitHub porque no se ha subido.
- **Dónde:** git log: 57 commits en main, sin ramas ni PR; Sin flujos de CI
- **Problema:** Nada impide publicar código que no compila o no pasa pruebas.
- **Riesgo:** Errores en producción.
- **Consecuencias:** Correcciones urgentes y sin punto claro de regreso.
- **Solución recomendada:** Rama por cambio, PR con verificación (compilar, pruebas, auditoría) y etiqueta por versión desplegada.
- **Cómo comprobarlo:** PR de prueba con un error intencional.

### INF-04 · P2 · Sin punto de salud, métricas ni alertas

**Estado:** Confirmado en código. **Categoría:** INFRASTRUCTURE. **Plan:** Fase 3. **Situación:** Parcial.

- **Avance:** GET /api/health sin sesión: 200 si la base responde, 503 si no contesta en 3 segundos, sin datos internos. Falta darlo de alta en un monitor externo con avisos.
- **Dónde:** [app.module.ts](../../backend/src/app.module.ts) (sin Terminus ni ruta de salud); [usuarios/utils/mail.service.ts](../../backend/src/usuarios/utils/mail.service.ts) (console.error)
- **Problema:** No hay forma automática de saber si el sistema, la BD o los proveedores fallan. Los registros no llevan identificador de petición.
- **Riesgo:** Los usuarios avisan antes que el sistema.
- **Consecuencias:** Diagnóstico lento. La bitácora ayuda con las acciones, no con la disponibilidad. Puede haber monitoreo externo no documentado.
- **Solución recomendada:** `GET /api/health` con revisión de BD, monitoreo externo de disponibilidad, registro estructurado y alertas por errores 5xx y de timbrado.
- **Cómo comprobarlo:** Detener la BD de pruebas y confirmar la alerta.

### INF-05 · P2 · Configuración sin validar al arrancar

**Estado:** Confirmado en código. **Categoría:** INFRASTRUCTURE. **Plan:** Fase 3. **Situación:** Corregido en fase 3.

- **Avance:** El backend no arranca si falta una variable obligatoria o un valor tiene formato inválido, y el mensaje solo nombra la variable. Puerto de la base (PUERTO_DB) y número de conexiones (CONEXIONES_DB) configurables. Un secreto corto solo genera aviso, para no dejar fuera de servicio a producción. node dist/scripts/revisar-entorno.js revisa el .env antes de publicar.
- **Dónde:** `app.module.ts:50-68`; `(variables process.env leídas en cada uso)` (líneas del código auditado, antes de corregir)
- **Problema:** Solo `SECRET_JWT` falla con un mensaje claro. El puerto de la BD está fijo y no se configura el tamaño del grupo de conexiones. No hay `.env.example`.
- **Riesgo:** Una variable faltante se descubre hasta que alguien timbra o certifica.
- **Consecuencias:** Fallas en operación en lugar de en el despliegue.
- **Solución recomendada:** `validationSchema` en `ConfigModule`, `.env.example` sin valores y grupo de conexiones configurable.
- **Cómo comprobarlo:** Arrancar en pruebas sin una variable obligatoria.

### INF-06 · P2 · Archivos guardados en el disco del servidor y `uploads` sin excluir de git

**Estado:** Confirmado en código. **Categoría:** INFRASTRUCTURE. **Plan:** Fase 3. **Situación:** Parcial.

- **Avance:** uploads y temp excluidos de git. La guía del servidor incluye storage y uploads en el respaldo; falta que el respaldo exista (INF-02).
- **Dónde:** backend/.gitignore (excluye /storage, no /uploads); [main.ts:9-9](../../backend/src/main.ts#L9); [beneficiarios/beneficiarios.service.ts:20](../../backend/src/beneficiarios/beneficiarios.service.ts#L20)
- **Problema:** Constancias, imágenes y PDF viven en el disco local. `uploads` podría versionarse por error.
- **Riesgo:** Los archivos se pierden con el servidor, y con dos instancias cada una tendría los suyos.
- **Consecuencias:** Constancias fiscales irrecuperables.
- **Solución recomendada:** Incluirlos en el respaldo (INF-02), excluir `uploads` de git y valorar almacenamiento de objetos si se crece a más de una instancia.
- **Cómo comprobarlo:** `git check-ignore backend/uploads/x.png`.
