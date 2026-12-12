# 21. Ejecución de la fase 5

Fecha: 11 de diciembre de 2026. Las correcciones están en el código local, **sin publicar**. No se tocó producción, no se cambió el esquema de ninguna base y no se agregaron ni actualizaron dependencias (solo se quitaron 3 sin uso del frontend).

## Situación

| Tema | Situación |
|---|---|
| Consultas SQL con valores interpolados (SEG-21) | Terminado, con prueba que impide volver a interpolar |
| Detalles de autenticación (SEG-22) | Terminado, con pruebas |
| Datos de empresa en el navegador (ARQ-06) | Terminado |
| Catálogos retenidos (MEM-01) | Terminado |
| Peticiones que no se cancelan (MEM-02) | Terminado en los detalles de seguros, facturas y clientes, y en la consulta a Safelink de comodities |
| Stores consumidos completos (REN-04) | Terminado |
| Íconos de un servicio externo (REN-07) | Terminado |
| Restos de plantilla (ARQ-04) | Parcial |
| Acceso al API repetido (ARQ-03) | Parcial |
| Archivos demasiado grandes (ARQ-02) | Sin cambios, a propósito |
| Tipado y formato del backend (ARQ-05) | Sin cambios, a propósito |

## Qué cambia

| Para quién | Cambio |
|---|---|
| Usuarios | La contraseña admite de 8 a **64** caracteres (antes 15) |
| Usuarios | Una petición que tarda más de 3 minutos se corta y muestra "La solicitud tardó demasiado" |
| Usuarios | Al salir de un detalle de seguro, factura o cliente antes de que cargue, la petición se cancela y no aparece un aviso tardío |
| Usuarios | Al cerrar sesión ya no queda en el navegador la información de la empresa ni los catálogos de la página de inicio |
| Usuarios | En el celular desaparece el ícono de bandeja de entrada de la plantilla, que no hacía nada (en escritorio ya estaba oculto) |
| Usuarios | Los íconos aparecen al instante y funcionan aunque api.iconify.design no responda |
| Quien desarrolla | Los íconos se importan desde `@/lib/iconos`; un ícono nuevo requiere `npm run iconos` (ver [frontend/README.md](../../frontend/README.md)) |
| Quien desarrolla | Una consulta SQL con `${...}` que no sea una constante o un fragmento armado en el código hace fallar `npm test` |

**Al publicar se cierran todas las sesiones abiertas**: un token sin emisor ni destino se rechaza. Se acordó así el 2026-12-11 porque el servidor se reinstala completo y no habrá nadie conectado; cada usuario solo vuelve a iniciar sesión.

## Correcciones

| ID | Prioridad | Hallazgo | Evidencia | Plan | Situación |
|---|---|---|---|---|---|
| ARQ-02 | P2 | Archivos demasiado grandes con varias responsabilidades | Confirmado en código | Fase 5 | Pendiente: se divide cuando se modifique cada archivo |
| REN-04 | P2 | Stores de Zustand consumidos completos | Confirmado en código | Fase 5 | **Corregido en fase 5** |
| ARQ-03 | P3 | Acceso al API repetido en cada store | Confirmado en código | Fase 5 | Parcial |
| ARQ-04 | P3 | Restos de plantilla y código sin uso | Confirmado en código | Fase 5 | Parcial |
| ARQ-05 | P3 | Tipado débil y formato inconsistente en el backend | Confirmado en código | Fase 5 | Pendiente: requiere un commit aislado |
| ARQ-06 | P3 | Datos de empresa permanecen en el navegador tras cerrar sesión | Confirmado en código | Fase 5 | **Corregido en fase 5** |
| MEM-01 | P3 | Consumo de memoria por catálogos retenidos | Riesgo potencial | Fase 5 | **Corregido en fase 5** |
| MEM-02 | P3 | Casi ninguna petición se cancela al salir de la pantalla | Confirmado en código | Fase 5 | **Corregido en fase 5** |
| REN-07 | P3 | Íconos descargados de un servicio externo | Confirmado en código | Fase 5 | **Corregido en fase 5** |
| SEG-21 | P3 | Consultas SQL con valores interpolados | Confirmado en código | Fase 5 | **Corregido en fase 5** |
| SEG-22 | P3 | Detalles menores de autenticación | Confirmado en código | Fase 5 | **Corregido en fase 5** |

### Detalle

| ID | Qué se hizo | Archivos principales |
|---|---|---|
| SEG-21 | 29 consultas que interpolaban un id (`WHERE id = ${id}`) pasan a parámetros (`?`). Las rutas de imágenes y PDF de inicio validan el id con `ParseIntPipe` | Servicios de asegurados, beneficiarios, cliente-base, clientes, comisionistas, comisionista-cliente, cotizaciones, distribuidores, distribuidor-cliente, domicilio-cliente, home, linea-transporte, seguros, traslados, usuarios y vehículos; [sql-sin-interpolar.spec.ts](../../backend/src/utils/sql-sin-interpolar.spec.ts) |
| SEG-22 | Con correo inexistente se compara contra un hash ficticio, así el tiempo de respuesta es el mismo. El token lleva `iss: sac-api` y `aud: sac-sesion`; uno sin ellos o con otros se rechaza. Contraseña de 8 a 64 | [auth.service.ts](../../backend/src/auth/auth.service.ts), [jwt.constants.ts](../../backend/src/auth/jwt.constants.ts), [jwt.strategy.ts](../../backend/src/auth/jwt.strategy.ts), [password.rules.ts](../../backend/src/usuarios/dto/password.rules.ts), [password.ts](../../frontend/src/lib/password.ts); regla actualizada en [10](10_REGLAS_DE_NEGOCIO.md) |
| ARQ-06 | La empresa ya no se guarda en `localStorage`; se pide al servidor al entrar. Cerrar sesión, una sesión vencida o un 401 limpian el almacenamiento de sesión y el de inicio | [home/context/index.tsx](../../frontend/src/app/%28DashboardLayout%29/home/context/index.tsx), [SessionProvider.tsx](../../frontend/src/app/auth/context/SessionProvider.tsx) |
| MEM-01 | Se quitó la descarga del catálogo completo de códigos postales que seguía en los stores de beneficiarios, clientes y empresa (ya nadie la usaba desde REN-01) | Stores de esos módulos |
| MEM-02 | Los detalles de seguro, factura y cliente cancelan la petición anterior y la cancelan al salir de la pantalla. La espera de 5 s a Safelink en comodities empieza justo antes de la llamada y se limpia siempre | [http.ts](../../frontend/src/lib/http.ts), stores y páginas de detalle de seguros, facturas y clientes, [comodities.service.ts](../../backend/src/comodities/comodities.service.ts) |
| REN-04 | 156 lecturas de store completas, en 80 archivos, pasan a selectores (`useStore((s) => s.campo)` o `useShallow`); un componente ya no se vuelve a dibujar por cambios que no usa | Componentes de todos los módulos |
| REN-07 | Los 287 íconos usados (7 colecciones, 312 KB sin comprimir) se guardan en el proyecto y se dibujan sin internet. Un script los genera y revisa | [lib/iconos/index.ts](../../frontend/src/lib/iconos/index.ts), [generar-iconos.mjs](../../frontend/scripts/generar-iconos.mjs) |
| ARQ-04 | Se retiraron `/auth/register` (con `AuthRegister` y `SocialButtons`), las páginas `/icons/solar` y `/icons/tabler`, el enlace de registro de la plantilla, la bandeja de entrada de la plantilla en el celular y `netlify.toml` (el servidor usa Nginx). Los dos íconos de `react-icons` pasan a Iconify, así que ya no hace falta declararla. README reales en ambos proyectos. Con `knip` se borraron 32 archivos sin uso: tipos y contextos de las apps de demostración (blog, chat, correo, factura, kanban…), tarjetas y migas de pan de la plantilla, el aviso tipo *toast* de shadcn, una tabla genérica, un modal y `seguros/components/correos.tsx` (reemplazado por `destinatarios-correo`). Siguen en el historial de git | [frontend/README.md](../../frontend/README.md), [backend/README.md](../../backend/README.md) |
| ARQ-03 | Tiempo límite (3 min) y credenciales configurados una sola vez para todo Axios. No se creó la instancia común ni se tocaron las 186 llamadas | [http.ts](../../frontend/src/lib/http.ts) |

### Lo que queda de ARQ-04

- El menú horizontal de la plantilla (`layout/horizontal`, con su `MenuData.ts` de enlaces de demostración) y los componentes de encabezado `Messages`, `Notifications`, `AppLinks`, `Search` y `Quicklinks` siguen en el código. No se ven: el selector de diseño (`Customizer`) está comentado y el diseño fijo es vertical. Retirarlos es un cambio grande sin efecto visible; conviene hacerlo junto con la revisión de `knip`.
- `knip` (autorizado el 2026-12-11, ejecutado desde una carpeta temporal, sin instalarlo en el proyecto) ya no reporta archivos sin uso. Las 3 dependencias sin uso que reportó (`@radix-ui/react-toast`, `class-variance-authority`, `swr`; solo las usaban archivos de plantilla ya borrados) se quitaron el 2026-12-11 con tu confirmación: `npm uninstall` retiró 18 paquetes y no cambió la versión de ningún otro. También reporta exportaciones que nadie importa (sobre todo los tipos de cada store); no se tocaron porque no afectan al bundle.

### Por qué ARQ-02 y ARQ-05 no se tocaron

- **ARQ-02**: la regla del plan es dividir solo lo que se va a modificar o ya causó errores. Ninguna corrección de esta fase necesitó dividir los formularios de seguros ni `seguros.service.ts`; dividirlos ahora sería un cambio grande sin pruebas de pantalla que lo respalden.
- **ARQ-05**: el formato automático cambia casi todas las líneas del backend. Debe ir en un commit propio, después de guardar en git el trabajo de las fases 0 a 5; si no, el historial mezcla formato con correcciones y no se puede revisar.

## Pruebas

| Prueba | Resultado |
|---|---|
| Ninguna consulta interpola valores (SEG-21) | 1 unitaria pasa |
| Token con emisor y destino; sin ellos o con otros → 401; hash comparado aunque el correo no exista; contraseña de 64 caracteres aceptada y de 65 rechazada (SEG-22) | 4 completas pasan |
| Todos los íconos usados están en la colección local | `npm run iconos:revisar` pasa |
| Todas las suites | Backend: 62 unitarias y 210 completas pasan; `tsc` sin errores. Frontend: `tsc` sin errores; `knip` sin archivos sin uso |

**Sin probar todavía:** las pantallas en el navegador. ESLint no está instalado en el frontend, así que no se pudo revisar con él.

## Para ti, en orden

1. Probar en el navegador:
   - Iniciar y cerrar sesión; al cerrar, revisar que en el almacenamiento del navegador no quede `home-store` con la empresa.
   - Que la página de inicio muestre la empresa, las imágenes y los PDF.
   - Cambiar la contraseña con una de más de 15 caracteres.
   - Que los íconos se vean en el menú lateral (incluida la flecha de los submenús), en las tablas y en el aviso "COBERTURA DE SEGURO" del certificado de mercancía.
   - Abrir el detalle de un seguro, una factura y un cliente, y salir rápido antes de que cargue: no debe aparecer un aviso de error.
   - Formularios con muchos campos (seguros, cotizaciones): escribir, abrir combos y guardar, por el cambio de REN-04.
2. Al publicar, avisar que todos deben volver a iniciar sesión (los tokens anteriores ya no sirven).
3. Guardar en git el trabajo de las fases 0 a 5 antes de aplicar el formato de ARQ-05.
