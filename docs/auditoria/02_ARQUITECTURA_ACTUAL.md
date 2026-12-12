# 02. Arquitectura actual

SAC son dos aplicaciones en un mismo repositorio, `frontend` y `backend`, sin código compartido entre ellas. Solo el backend accede a la base de datos y a los proveedores.

## Vista general

```mermaid
flowchart LR
  U[Navegador] -->|HTTPS| N[Nginx<br/>según comentarios del código]
  N --> F[Frontend Next.js 15<br/>middleware de sesión]
  N -->|/api| B[Backend NestJS 11]
  B --> DB[(MySQL / MariaDB)]
  B --> FS[Disco del servidor<br/>uploads y storage]
  B --> S[Safelink<br/>seguros y certificados]
  B --> C[SICOFI<br/>timbrado CFDI]
  B --> R[Resend<br/>correo]
  B --> P[Puppeteer<br/>genera PDF]
```

Nginx no está en el repositorio. Se deduce de los comentarios en [configurar-aplicacion.ts](../../backend/src/api/configurar-aplicacion.ts#L34) (antes en main.ts) y debe confirmarse (INF-01).

## Tecnologías

| Capa | Tecnología | Versión |
|---|---|---|
| Frontend | Next.js con App Router | 15.5.28 |
| | React | 19 |
| | Estado: Zustand, con `persist` en sesión e inicio | 5 |
| | HTTP: Axios, sin instancia común | 1.x |
| | Interfaz: Tailwind 3.4, Flowbite React 0.10, Headless UI, Iconify | |
| | Tablas: TanStack Table 8. Gráficas: Recharts 3 | |
| | Validación de sesión en el middleware: jose | 6 |
| Backend | NestJS con Express | 11.1 |
| | TypeORM con mysql2 | 0.3.31 |
| | Passport JWT, bcrypt, Helmet, class-validator | |
| | PDF: Puppeteer. Excel: ExcelJS. ZIP: JSZip. XML: fast-xml-parser. Lectura de PDF: pdf-parse | |
| | Correo: Resend | |
| Base de datos | MariaDB en el equipo local, motor InnoDB, utf8mb4 | 11.4.13 |
| Lenguaje | TypeScript estricto en el frontend; permisivo en el backend (ARQ-05) | 5 |

La versión de la base de datos de producción está pendiente de verificar.

## Frontend

### Carpetas

```text
frontend/src
├── middleware.ts            valida el token antes de entrar a las páginas privadas
├── lib/                     http.ts (errores y descargas), password.ts, utils.ts
├── hooks/, utils/           apoyo de la plantilla
└── app/
    ├── auth/                inicio de sesión, recuperación y sesión global
    ├── components/          componentes propios reutilizables y restos de plantilla
    └── (DashboardLayout)/
        ├── layout/          encabezado, menú lateral
        ├── home/            página de inicio y store de catálogos
        ├── seguros/ facturas/ cotizaciones/ dashboards/
        ├── catalogos/       cliente-base, clientes, distribuidores, comisionistas, beneficiarios, asegurados
        ├── configuracion/   usuarios, roles, bitácora, empresa, inicio y catálogos de transporte
        └── reportes/        cinco reportes
```

Cada módulo repite el mismo patrón: `page.tsx`, `components/`, `context/index.tsx` (store de Zustand que llama al API) y `type/`. Es predecible y conviene conservarlo.

### Cómo se protege la navegación

1. `middleware.ts` verifica la firma del token en las rutas privadas.
2. `SessionProvider` consulta `GET /api/auth/me` y obtiene los permisos del perfil.
3. El menú y las rutas se muestran según esos permisos.

Esta protección es solo visual. La autorización debe estar en el backend, donde se completó en la fase 1 (SEG-04 a SEG-07).

### Estado

| Store | Qué guarda | Persistencia |
|---|---|---|
| Sesión | Usuario y permisos; sin token | `localStorage`, se limpia al salir |
| Inicio | Catálogos generales, empresa, avisos y `loading` global | `localStorage`, **no se limpia al salir** (ARQ-06) |
| Uno por módulo | Listados, detalle y acciones | Memoria |

## Backend

### Organización

Hay un módulo de NestJS por tabla o proceso, con controlador, servicio, entidad y DTO. No hay capa de casos de uso ni repositorios propios: el servicio valida, consulta, llama a proveedores y arma la respuesta. Para este tamaño la estructura es válida; el problema está en dos servicios muy grandes, seguros (1,995 líneas) y facturas (1,188).

| Elemento transversal | Dónde | Estado |
|---|---|---|
| Autenticación | `auth/jwt.strategy.ts`, `auth/jwt-auth.guard.ts` | Bien para web, bloquea móvil (MOV-01) |
| Documentos del cliente | `auth/acceso-cliente.guard.ts` | Bien diseñado, aplicado de forma parcial |
| Permiso por módulo | `perfiles/permiso.guard.ts` | Solo en usuarios, perfiles, bitácora y reportes |
| Bitácora | Interceptor global con contexto por petición | Bien |
| Errores de proveedores | `utils/throw-error.service.ts` | Centralizado, expone mensajes (SEG-20) |
| Validación | `ValidationPipe` global con lista blanca | Bien, con DTO incompletos (VAL-01) |

### Módulos

| Grupo | Módulos |
|---|---|
| Operación | seguros, facturas, facturas-pagos, cotizaciones |
| Clientes y socios | cliente-base, clientes, domicilio-cliente, beneficiarios, asegurados, distribuidores, distribuidor-cliente, comisionistas, comisionista-cliente |
| Análisis | dashboard, reportes |
| Sistema | auth, usuarios, perfiles, bitacora, conceptos-bitacora, empresa, home, proceso |
| Catálogos de transporte | buques, carreteras, comodities, contenedores, embarques, empaques, linea-transporte, puerto-aeropuerto, sumas-aseguradas-contenedor, transportes, transportistas, traslados, ubicaciones-bienes, vehiculos |
| Catálogos generales y fiscales | clave-producto-sat, codigo-postal, estados, forma-pago, monedas, motivo-cancelacion, paises, regimen-fiscal, uso-cfdi |

`ScheduleModule` está activo, pero no existe ninguna tarea programada.

## Flujos principales

### Del seguro a la factura

```mermaid
sequenceDiagram
  participant U as Usuario
  participant W as Web
  participant A as API
  participant S as Safelink
  participant F as SICOFI
  U->>W: Captura el seguro
  W->>A: POST /seguros/carga
  alt Personal de SAC
    A->>S: Crea borrador
    S-->>A: Operación y costos
    A->>A: Guarda con estatus 1
  else Usuario del cliente
    A->>A: Guarda con estatus 0 y avisa a SAC por correo
    U->>A: SAC lo envía con GET /seguros/send-safelink/:id
    A->>S: Crea borrador
  end
  U->>A: PATCH /seguros/certificar/:id
  A->>S: Certifica
  A->>A: Estatus 2
  W->>W: Calcula el precio al cliente en el navegador
  W->>A: PATCH /seguros/save-calculos/:id
  A->>A: Estatus 3, sin recalcular
  U->>A: POST /facturas o /facturas/seguros
  A->>F: Timbra CFDI
  A->>A: Factura 2, seguro 4
```

Desde la fase 1 el servidor calcula los importes; la pantalla solo los muestra (SEG-06).

### Inicio de sesión

```mermaid
sequenceDiagram
  participant W as Web
  participant A as API
  participant D as BD
  W->>A: POST /auth/login
  A->>D: Busca usuario activo y compara bcrypt
  A-->>W: Datos del usuario y cookie httpOnly de 24 h
  W->>A: GET /auth/me en cada carga
  A->>D: Comprueba usuario activo y perfil vigente
  A-->>W: Usuario, permisos y tipo de cambio
```

## Integraciones

| Servicio | Uso | Riesgo |
|---|---|---|
| Safelink | Beneficiarios, borradores, certificación, certificado PDF y tipo de cambio | Sin tiempo límite (ERR-03); dos llaves distintas (ERR-04) |
| SICOFI | Timbrado, cancelación y PDF del CFDI | Sin tiempo límite; token guardado en la tabla `proceso` (SEG-08) |
| Resend | Todos los correos | Rechazos no detectados en algunos envíos (ERR-02) |
| Iconify | Íconos de la interfaz | Dependencia externa en tiempo de ejecución (REN-07) |

## Dependencias relevantes

- **Vulnerables:** 50 avisos en backend y 8 en frontend; el detalle está en [03](03_AUDITORIA_SEGURIDAD.md) (SEG-12).
- **Sin uso en frontend**, según knip: `@radix-ui/react-toast`, `class-variance-authority` y `swr`.
- **Usada sin declarar:** `react-icons`.
- `.npmrc` usa `legacy-peer-deps=true`, lo que oculta incompatibilidades entre versiones.

## Hallazgos de arquitectura

### ARQ-01 · P2 · API sin versión ni documentación de contrato

**Estado:** Confirmado en código. **Categoría:** ARCHITECTURE. **Plan:** Fase 4. **Situación:** Corregido en fase 4.

- **Avance:** Todas las rutas responden también en /api/v1 (las actuales siguen igual). Documentación OpenAPI en /api/docs, solo fuera de producción o con DOCUMENTACION_API=true; incluye solo las rutas /api/v1. Nueva dependencia @nestjs/swagger 11.4.8, compatible con Nest 11, con su analítica de instalación apagada.
- **Dónde:** `main.ts:59`; `backend/package.json (sin @nestjs/swagger)` (líneas del código auditado, antes de corregir)
- **Problema:** Las rutas cuelgan de `/api` sin versión y no existe OpenAPI.
- **Riesgo:** Una app instalada no se actualiza al instante: cualquier cambio de respuesta puede romperla.
- **Consecuencias:** Versiones viejas de la app que dejan de funcionar.
- **Solución recomendada:** Versionado por URI (`/api/v1`) y Swagger generado desde los DTO, visible solo fuera de producción o con sesión.
- **Cómo comprobarlo:** Abrir la documentación y comparar con 09_INVENTARIO_API.md.

### ARQ-02 · P2 · Archivos demasiado grandes con varias responsabilidades

**Estado:** Confirmado en código. **Categoría:** ARCHITECTURE. **Plan:** Fase 5. **Situación:** Pendiente.

- **Dónde:** [frontend/…/seguros/components/form-seguro-mercancia-safe.tsx](../../frontend/src/app/%28DashboardLayout%29/seguros/components/form-seguro-mercancia-safe.tsx) (4,807 líneas, unos 110 useState); [frontend/…/seguros/components/form-seguro-contenedor-safe.tsx](../../frontend/src/app/%28DashboardLayout%29/seguros/components/form-seguro-contenedor-safe.tsx) (3,379); [seguros/seguros.service.ts](../../backend/src/seguros/seguros.service.ts) (1,995); [facturas/facturas.service.ts](../../backend/src/facturas/facturas.service.ts) (1,188)
- **Problema:** Un mismo archivo captura, valida, calcula, transforma y llama al API. En el servicio de seguros se repite la construcción del envío a Safelink.
- **Riesgo:** Corregir un punto deja otro sin corregir; BD-07 y VAL-03 son ejemplos.
- **Consecuencias:** Cambios lentos y con regresiones.
- **Solución recomendada:** Dividir gradualmente, con pruebas primero: secciones de formulario, validadores puros, `SafelinkClient` y servicio de cálculo.
- **Cómo comprobarlo:** Revisión de tamaño y cobertura.

### ARQ-03 · P3 · Acceso al API repetido en cada store

**Estado:** Confirmado en código. **Categoría:** ARCHITECTURE. **Plan:** Fase 5. **Situación:** Pendiente.

- **Dónde:** 186 llamadas a Axios localizadas en el frontend, sin axios.create; `frontend/src/app/(DashboardLayout)/*/context/index.tsx`
- **Problema:** Cada acción repite URL base, credenciales, `loading`, aviso y captura de errores.
- **Riesgo:** Comportamientos distintos entre módulos.
- **Consecuencias:** Agregar tiempo límite, versión o seguimiento obliga a tocar decenas de archivos.
- **Solución recomendada:** Instancia única de Axios con tiempo límite e interceptores, y una función auxiliar para acciones. `lib/http.ts` ya centraliza los mensajes.
- **Cómo comprobarlo:** Búsqueda de importaciones directas de `axios`.

### ARQ-04 · P3 · Restos de plantilla y código sin uso

**Estado:** Confirmado en código. **Categoría:** ARCHITECTURE. **Plan:** Fase 5. **Situación:** Pendiente.

- **Dónde:** frontend/src/app/auth/register; frontend/src/app/(DashboardLayout)/icons; MenuData.ts (1,074 líneas); knip: 31 archivos y 3 dependencias sin uso; 9 endpoints que la web no usa o solo usa de forma dinámica (ver 09); [frontend/netlify.toml](../../frontend/netlify.toml); README de plantilla en ambos proyectos
- **Problema:** Páginas, menús y dependencias de la plantilla siguen publicados. `react-icons` se usa sin estar declarada en `package.json`.
- **Riesgo:** Páginas públicas sin función, como `/auth/register`, e instalaciones que fallen por la dependencia faltante.
- **Consecuencias:** Confusión y más superficie que mantener.
- **Solución recomendada:** Retirar por grupos tras confirmar cada caso, declarar `react-icons` y escribir README reales.
- **Cómo comprobarlo:** `knip` y `next build` después de cada grupo.

### ARQ-05 · P3 · Tipado débil y formato inconsistente en el backend

**Estado:** Confirmado en código. **Categoría:** ARCHITECTURE. **Plan:** Fase 5. **Situación:** Pendiente.

- **Dónde:** [backend/tsconfig.json](../../backend/tsconfig.json) (noImplicitAny: false); eslint: 1,091 usos inseguros de any y 285 variables sin uso; 18,364 de 19,851 errores de eslint son de formato
- **Problema:** El compilador no avisa cuando un dato no tiene tipo, y el volumen de avisos de formato oculta los importantes.
- **Riesgo:** Errores como el campo inexistente de ERR-05 pasan inadvertidos.
- **Consecuencias:** Fallas que solo aparecen en ejecución.
- **Solución recomendada:** Aplicar formato en un commit aislado y activar reglas estrictas por carpeta, empezando por facturas y seguros.
- **Cómo comprobarlo:** `npx eslint` sin `--fix`. El script `lint` actual modifica archivos.

### ARQ-06 · P3 · Datos de empresa permanecen en el navegador tras cerrar sesión

**Estado:** Confirmado en código. **Categoría:** ARCHITECTURE. **Plan:** Fase 5. **Situación:** Pendiente.

- **Dónde:** [frontend/…/home/context/index.tsx:829-846](../../frontend/src/app/%28DashboardLayout%29/home/context/index.tsx#L829); [frontend/src/app/auth/context/index.tsx](../../frontend/src/app/auth/context/index.tsx)
- **Problema:** El store `home-store` guarda en `localStorage` empresa y catálogos, y al cerrar sesión solo se limpia `session-storage`.
- **Riesgo:** En un equipo compartido quedan visibles los costos y datos de la empresa.
- **Consecuencias:** Exposición local de información comercial. No incluye tokens ni contraseñas.
- **Solución recomendada:** Limpiar `home-store` al cerrar sesión y guardar solo catálogos públicos.
- **Cómo comprobarlo:** Cerrar sesión y revisar `localStorage`.
