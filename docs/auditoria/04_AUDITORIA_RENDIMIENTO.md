# 04. Auditoría de rendimiento

Con el volumen actual no hay un problema grave. Dos puntos sí conviene corregir pronto: la descarga completa de códigos postales y los listados sin paginar. No se encontraron fugas de memoria confirmadas.

## Cómo se midió

| Medición | Método |
|---|---|
| Peso de páginas | `next build` sobre una copia del frontend, fuera del repositorio |
| Tamaño de respuestas | Consultas de solo lectura en la base de datos local, con el resultado convertido a JSON |
| Planes de consulta | `EXPLAIN` en la base de datos local |
| Dibujos innecesarios y fugas | Lectura de código; **no se usó React Profiler ni capturas de memoria** |
| Carga concurrente | **No se realizó**: requiere un ambiente de pruebas |

## Hallazgos

| ID | Prioridad | Hallazgo | Evidencia | Plan | Situación |
|---|---|---|---|---|---|
| REN-01 | P1 | El catálogo completo de códigos postales se descarga al abrir formularios | Confirmado en código | Fase 4 | **Corregido en fase 4** |
| REN-02 | P1 | Listados sin paginación ni filtro en el servidor | Confirmado en código | Fase 4 | Parcial |
| REN-03 | P2 | Páginas pesadas sin carga diferida | Confirmado en código | Fase 4 | **Corregido en fase 4** |
| REN-04 | P2 | Stores de Zustand consumidos completos | Confirmado en código | Fase 5 | Pendiente |
| REN-05 | P2 | Un solo indicador de carga para todas las peticiones | Confirmado en código | Fase 4 | **Corregido en fase 4** |
| REN-06 | P2 | Inicio de sesión en Safelink en cada operación | Confirmado en código | Fase 4 | **Corregido en fase 4** |
| MEM-01 | P3 | Consumo de memoria por catálogos retenidos | Riesgo potencial | Fase 5 | Pendiente |
| MEM-02 | P3 | Casi ninguna petición se cancela al salir de la pantalla | Confirmado en código | Fase 5 | Pendiente |
| REN-07 | P3 | Íconos descargados de un servicio externo | Confirmado en código | Fase 5 | Pendiente |

## Frontend

### Peso de la primera carga

| Página | First Load JS |
|---|---|
| `/seguros` | 420 kB |
| `/facturas` | 369 kB |
| Comisiones a pagar y pagadas | 337 a 338 kB |
| Facturación anual | 329 kB |
| Bitácora | 315 kB |
| Reporte de clientes | 306 kB |
| Dashboard | 274 kB |
| Inicio | 234 kB |
| Inicio de sesión | 221 kB |
| Compartido por todas | 103 kB |
| Middleware | 40 kB |

Ninguna página usa `next/dynamic` ni `React.lazy`. Los formularios de seguros, que suman más de 8,000 líneas, se descargan aunque el usuario solo consulte el listado.

### Efectos, temporizadores y peticiones

| Aspecto | Resultado |
|---|---|
| Temporizadores y listeners | Los revisados tienen limpieza |
| URL temporales de PDF y descargas | Se liberan |
| `AbortController` | Solo en dos componentes (MEM-02) |
| Catálogos generales | 12 peticiones en paralelo con vigencia de 30 minutos: correcto |
| Dashboard | 10 peticiones en paralelo, cada una pequeña: aceptable |
| `useEffect` con dependencias incompletas | Presentes en varias páginas. No se confirmó un error visible; el frontend no tiene ESLint configurado que lo avise |
| `reactStrictMode` | Apagado en `next.config.mjs`; oculta efectos mal limpiados durante el desarrollo |

### Zustand y Axios

Cada store mezcla datos, avisos y estado de carga, y se consume completo. El indicador `loading` global (REN-05) es el efecto más visible: puede habilitar un botón antes de que termine su propia petición. No hay instancia común de Axios ni tiempo límite (ARQ-03).

### Imágenes

Las imágenes del inicio se sirven con `next/image` desde un origen permitido y se aceptan de hasta 5 MB. Next.js las redimensiona al mostrarlas.

## Backend

| Aspecto | Resultado |
|---|---|
| Listados | Sin paginación (REN-02). El de seguros regresa unas 130 columnas y une más de 25 tablas |
| Compresión | NestJS no comprime. Puede hacerlo Nginx: sin verificar |
| Proveedores | Inicio de sesión en Safelink por operación (REN-06) y sin tiempo límite (ERR-03) |
| PDF | Un navegador compartido, recursos en caché y páginas cerradas en `finally`: bien |
| Tipo de cambio | Con caché y tiempo límite en `TipoCambioService`: bien. `SegurosService` no lo usa |
| Reportes y dashboard | Agregados en una sola consulta; ya se corrigieron consultas repetidas: bien |
| Sesión | Una consulta por llave primaria en cada petición: aceptable |

### Tamaño de los catálogos

| Catálogo | Filas | JSON aproximado |
|---|---|---|
| Códigos postales | 156,836 | **20.6 MB** |
| Puertos y aeropuertos | 10,133 | 830 KB en total; se pide por tipo de transporte |
| Estados | 5,249 | 393 KB en total; la web lo pide por país |
| Buques | 2,426 | 102 KB |
| Clientes base | 591 | 45 KB |

## Base de datos

El resultado de `EXPLAIN` y los índices propuestos están en [06_AUDITORIA_BASE_DE_DATOS.md](06_AUDITORIA_BASE_DE_DATOS.md) (BD-10). Con 17 seguros y 8 facturas en la base local, la falta de índices no se nota todavía.

No se configura el tamaño del grupo de conexiones: se usa el predeterminado de `mysql2`, de 10. Es suficiente para el uso actual y debe revisarse con la prueba de carga (INF-05).

## Fugas de memoria

**No se confirmó ninguna.** Riesgos descartados y pendientes:

| Elemento | Conclusión |
|---|---|
| Navegador de Puppeteer | Uno compartido, con cierre de páginas garantizado |
| Mapa de correos de recuperación | Se limpia por tiempo |
| Cachés de recursos y tipo de cambio | De tamaño fijo |
| Códigos postales en tres stores | Retención durante la sesión, no fuga (MEM-01) |
| Temporizador en la búsqueda de mercancía | Vence solo a los 5 s |

## Detalle

### REN-01 · P1 · El catálogo completo de códigos postales se descarga al abrir formularios

**Estado:** Confirmado en código. **Categoría:** PERFORMANCE. **Plan:** Fase 4. **Situación:** Corregido en fase 4.

- **Avance:** GET /codigo-postal/buscar?q= regresa como máximo 100 códigos que empiezan con lo escrito (3 a 5 dígitos). Los 4 formularios buscan mientras se escribe, en lugar de descargar unas 157 mil filas. Cambio visible: la búsqueda es por inicio del código, antes era por contenido. Índice manual IDX_codigo_postal_codigo en 02_indices.sql.
- **Dónde:** `codigo-postal/codigo-postal.controller.ts:12`; `frontend/…/catalogos/clientes/components/form-cliente.tsx:449`; `frontend/…/catalogos/clientes/components/form-domicilio-cliente-c.tsx:243`; `frontend/…/catalogos/beneficiarios/components/form-beneficiario.tsx:538`; `frontend/…/configuracion/empresa/components/form-empresa.tsx:282` (líneas del código auditado, antes de corregir)
- **Problema:** Son 156,836 filas: unos 20.6 MB de JSON, unos 2 MB si el servidor comprime. Se guardan en tres stores distintos.
- **Riesgo:** Cada apertura consume red, memoria del navegador y CPU del servidor.
- **Consecuencias:** Formularios lentos e inviable en datos móviles.
- **Solución recomendada:** `GET /api/codigo-postal/:cp` que regrese solo las colonias de ese código, con índice en la columna.
- **Cómo comprobarlo:** Pestaña Red al abrir "Nuevo cliente".

### REN-02 · P1 · Listados sin paginación ni filtro en el servidor

**Estado:** Confirmado en código. **Categoría:** PERFORMANCE. **Plan:** Fase 4. **Situación:** Parcial.

- **Avance:** Rutas nuevas /listado en seguros, facturas, cotizaciones y clientes: página, tamaño (máximo 100), texto, estatus y fechas, con columnas reducidas y el mismo alcance por perfil que los listados actuales. La web sigue con los listados completos: su tabla usa el registro completo para editar, ver e imprimir, y migrarla requiere probar cada pantalla.
- **Dónde:** [seguros/seguros.service.ts:881-890](../../backend/src/seguros/seguros.service.ts#L881); [facturas/facturas.service.ts:719-732](../../backend/src/facturas/facturas.service.ts#L719); [cotizaciones/cotizaciones.service.ts:227-241](../../backend/src/cotizaciones/cotizaciones.service.ts#L227); [clientes/clientes.service.ts:89-105](../../backend/src/clientes/clientes.service.ts#L89)
- **Problema:** Los listados regresan todas las filas y se filtran en el navegador. El de seguros trae unas 130 columnas y une más de 25 tablas. Tras cada acción se recarga completo.
- **Riesgo:** El tiempo y el peso crecen con cada seguro.
- **Consecuencias:** Hoy es imperceptible por el bajo volumen local; con miles de registros la pantalla se volvería lenta.
- **Solución recomendada:** Paginación y filtros en el servidor, con una lista de columnas reducida y el detalle aparte.
- **Cómo comprobarlo:** Copia con 10,000 seguros generados, en ambiente de pruebas.

### REN-03 · P2 · Páginas pesadas sin carga diferida

**Estado:** Confirmado en código. **Categoría:** PERFORMANCE. **Plan:** Fase 4. **Situación:** Corregido en fase 4.

- **Avance:** Los formularios y vistas previas que solo aparecen al abrir un modal se descargan hasta entonces: /seguros pasa de 421 a 348 kB y /facturas de 369 a 333 kB en la primera carga.
- **Dónde:** `next build: /seguros 420 kB, /facturas 369 kB, comisiones 337-338 kB, facturación anual 329 kB (First Load JS)`; `frontend/…/(sin next/dynamic ni React.lazy)` (líneas del código auditado, antes de corregir)
- **Problema:** Formularios de miles de líneas, modales y gráficas se incluyen en la primera carga.
- **Riesgo:** Primera visita lenta en equipos modestos o redes móviles.
- **Consecuencias:** Espera antes de poder usar la página.
- **Solución recomendada:** Cargar con `next/dynamic` los formularios y modales al abrirlos, y `recharts` solo en dashboard y reportes.
- **Cómo comprobarlo:** Comparar la salida de `next build`.

### REN-04 · P2 · Stores de Zustand consumidos completos

**Estado:** Confirmado en código. **Categoría:** PERFORMANCE. **Plan:** Fase 5. **Situación:** Pendiente.

- **Dónde:** [frontend/…/seguros/page.tsx](../../frontend/src/app/%28DashboardLayout%29/seguros/page.tsx); [frontend/…/seguros/components/form-seguro-mercancia-safe.tsx](../../frontend/src/app/%28DashboardLayout%29/seguros/components/form-seguro-mercancia-safe.tsx); [frontend/…/home/context/index.tsx](../../frontend/src/app/%28DashboardLayout%29/home/context/index.tsx)
- **Problema:** Los componentes usan `useXStore()` sin selector: cualquier cambio del store los vuelve a dibujar. El store de inicio se usa en casi todas las páginas para avisos y `loading`.
- **Riesgo:** Dibujos innecesarios en formularios con más de 100 estados.
- **Consecuencias:** Escritura lenta en equipos modestos. No se midió con el perfilador.
- **Solución recomendada:** Selectores con `useShallow`, empezando por los formularios de seguros.
- **Cómo comprobarlo:** React Profiler antes y después.

### REN-05 · P2 · Un solo indicador de carga para todas las peticiones

**Estado:** Confirmado en código. **Categoría:** PERFORMANCE. **Plan:** Fase 4. **Situación:** Corregido en fase 4.

- **Avance:** La pantalla de carga sigue visible mientras quede alguna petición que empezó con ella encendida, aunque otra termine antes.
- **Dónde:** `frontend/…/home/context/index.tsx` (líneas del código auditado, antes de corregir)
- **Problema:** `loading` es un booleano global: la primera petición que termina lo apaga aunque otras sigan.
- **Riesgo:** Botones que se habilitan antes de tiempo.
- **Consecuencias:** Doble envío; agrava BD-03 y ERR-05.
- **Solución recomendada:** Estado de carga por acción.
- **Cómo comprobarlo:** Red lenta en el navegador y dos peticiones simultáneas.

### REN-06 · P2 · Inicio de sesión en Safelink en cada operación

**Estado:** Confirmado en código. **Categoría:** PERFORMANCE. **Plan:** Fase 4. **Situación:** Corregido en fase 4.

- **Avance:** El token de Safelink se reutiliza por cuenta hasta 60 s antes de vencer, como máximo TOKEN_SAFELINK_CACHE_SEGUNDOS (1800 por omisión; 0 lo apaga). Solo se guarda si el token trae su vencimiento; si no, se inicia sesión cada vez, como antes. Cambiar la contraseña de Safelink usa una sesión nueva.
- **Dónde:** `utils/get-token-safelink.service.ts`; `seguros/seguros.service.ts:614-843,935-1300` (líneas del código auditado, antes de corregir)
- **Problema:** Cada operación pide token nuevo y tipo de cambio. `createContenedor` lo repite por contenedor y `update` consulta Safelink aun cuando no enviará nada.
- **Riesgo:** Más tiempo de espera y posible límite del proveedor.
- **Consecuencias:** Guardados lentos y fallas evitables.
- **Solución recomendada:** Guardar el token en memoria por usuario hasta poco antes de su vencimiento y reutilizar `TipoCambioService`, que ya tiene caché.
- **Cómo comprobarlo:** Contar llamadas al proveedor simulado.

### MEM-01 · P3 · Consumo de memoria por catálogos retenidos

**Estado:** Riesgo potencial. **Categoría:** MEMORY. **Plan:** Fase 5. **Situación:** Pendiente.

- **Dónde:** [frontend/…/catalogos/clientes/context/index.tsx:698](../../frontend/src/app/%28DashboardLayout%29/catalogos/clientes/context/index.tsx#L698); [frontend/…/catalogos/beneficiarios/context/index.tsx:387](../../frontend/src/app/%28DashboardLayout%29/catalogos/beneficiarios/context/index.tsx#L387); [frontend/…/configuracion/empresa/context/index.tsx:106](../../frontend/src/app/%28DashboardLayout%29/configuracion/empresa/context/index.tsx#L106)
- **Problema:** Los códigos postales quedan en tres stores globales durante toda la sesión. **No se confirmaron fugas:** los temporizadores, listeners y URL temporales revisados tienen limpieza, y Puppeteer cierra sus páginas en `finally`.
- **Riesgo:** Pestañas con memoria alta en equipos modestos.
- **Consecuencias:** Navegador lento tras varias horas.
- **Solución recomendada:** Se resuelve con REN-01.
- **Cómo comprobarlo:** Captura de memoria del navegador antes y después.

### MEM-02 · P3 · Casi ninguna petición se cancela al salir de la pantalla

**Estado:** Confirmado en código. **Categoría:** MEMORY. **Plan:** Fase 5. **Situación:** Pendiente.

- **Dónde:** [frontend/…/home/components/modal-clientes-sin-asegurar.tsx](../../frontend/src/app/%28DashboardLayout%29/home/components/modal-clientes-sin-asegurar.tsx); [frontend/…/home/components/modal-facturas-adeudadas.tsx](../../frontend/src/app/%28DashboardLayout%29/home/components/modal-facturas-adeudadas.tsx); [comodities/comodities.service.ts:28-34](../../backend/src/comodities/comodities.service.ts#L28)
- **Problema:** Solo dos componentes usan `AbortController`. En `comodities.service` el temporizador de 5 s no se limpia si la respuesta llega antes; vence solo y no se acumula.
- **Riesgo:** Respuestas tardías que pisan datos más nuevos en el store.
- **Consecuencias:** Listado con filtros anteriores en redes lentas.
- **Solución recomendada:** Cancelar al desmontar en consultas de detalle y búsquedas, y usar la opción `timeout` de Axios.
- **Cómo comprobarlo:** Cambiar de página con red lenta y revisar peticiones canceladas.

### REN-07 · P3 · Íconos descargados de un servicio externo

**Estado:** Confirmado en código. **Categoría:** PERFORMANCE. **Plan:** Fase 5. **Situación:** Pendiente.

- **Dónde:** 98 archivos importan @iconify/react; no hay addCollection ni addIcon
- **Problema:** Sin colecciones registradas, la librería pide los íconos a su API pública en tiempo de ejecución.
- **Riesgo:** Los íconos dependen de un tercero y de la red.
- **Consecuencias:** Menús sin íconos si el servicio falla, y una CSP más complicada (SEG-19).
- **Solución recomendada:** Incluir en el proyecto solo los íconos usados.
- **Cómo comprobarlo:** Pestaña Red filtrando por `iconify`.

## Orden recomendado

1. REN-01: un solo endpoint nuevo y beneficio inmediato en cuatro formularios.
2. REN-05: evita dobles envíos.
3. REN-02 junto con los índices de BD-10.
4. REN-03 y REN-06.
5. Prueba de carga en un ambiente de pruebas: 20 usuarios simultáneos y 10,000 seguros generados.
