# 11. Plan de la futura app Flutter

Este documento es una propuesta. **No se creó código, carpetas ni componentes móviles.** El desarrollo no debe empezar hasta cumplir el [checklist](15_CHECKLIST_PREPARACION_FLUTTER.md).

## Recomendación en breve

| Tema | Recomendación |
|---|---|
| Primera versión | App para consultar, dar seguimiento y solicitar. Sin configuración ni catálogos |
| Usuarios iniciales | Personal del cliente (perfil 3) y personal de SAC para consulta |
| Arquitectura | Clean Architecture por módulo |
| Estado | Riverpod |
| Navegación | go_router |
| Red | Dio |
| Autenticación | Access token corto y refresh token por dispositivo |
| API | Solo `/api/v1` |

## Alcance

### Versión 1

| Módulo | Incluye | Perfil |
|---|---|---|
| Acceso | Inicio de sesión, recuperación, términos, cambio de contraseña y cierre de sesión | Todos |
| Inicio | Avisos, documentos, facturas por pagar y clientes sin asegurar | Todos |
| Seguros | Listado, filtros, detalle, estatus, certificado PDF, envío por correo y fijar | Todos |
| Nueva solicitud | Carga y contenedor por pasos, con borrador en el teléfono | Perfil 3 |
| Facturas | Listado, saldo, pagos y descarga de PDF, XML y ZIP | Todos |
| Clientes y beneficiarios | Consulta y alta, con lectura de constancia fiscal | Perfil 3 |

### Versión 2

Cotizaciones, dashboard, cuentas por cobrar, cálculo y certificación para personal de SAC, y notificaciones push.

### Se queda en la web

Usuarios, perfiles, bitácora, empresa, imágenes y PDF del inicio, catálogos de transporte, comisiones, facturas libres y timbrado. Son tareas administrativas, poco frecuentes, con tablas anchas o con efecto fiscal. El mapeo completo está en [12_MAPEO_WEB_FLUTTER.md](12_MAPEO_WEB_FLUTTER.md).

## Arquitectura

```mermaid
flowchart TB
  subgraph Presentación
    P[Pantallas y widgets] --> N[Notifiers de Riverpod]
  end
  subgraph Dominio
    N --> U[Casos de uso]
    U --> R[Contratos de repositorio]
    E[Entidades y objetos de valor]
  end
  subgraph Datos
    RI[Repositorios] -.implementan.-> R
    RI --> A[API con Dio]
    RI --> L[Base local y almacenamiento seguro]
  end
```

| Capa | Contiene | Regla |
|---|---|---|
| Dominio | Entidades, objetos de valor (RFC, importe, número de contenedor), casos de uso y contratos | Dart puro: sin Flutter, Dio ni JSON |
| Datos | DTO, conversión a entidades, fuentes remota y local | Único lugar que conoce nombres como `idEstatusSeg` |
| Presentación | Pantallas, widgets y estado | No llama al API ni calcula importes |

Los casos de uso se justifican donde hay reglas, como crear una solicitud o validar un contenedor. Para una consulta simple, el estado puede usar el repositorio directamente.

### Carpetas propuestas

```text
lib/
├── main_dev.dart, main_staging.dart, main_prod.dart
├── app/                    router, tema, localización, arranque
├── core/
│   ├── network/            cliente Dio, interceptores, errores
│   ├── auth/               sesión, almacenamiento seguro, renovación
│   ├── storage/            base local, caché de catálogos
│   ├── logging/
│   └── widgets/            componentes compartidos
└── features/
    ├── auth/
    ├── home/
    ├── seguros/
    │   ├── domain/         entities, value_objects, repositories, use_cases
    │   ├── data/           dto, mappers, datasources, repositories
    │   └── presentation/   screens, widgets, notifiers
    ├── facturas/
    ├── clientes/
    ├── beneficiarios/
    └── catalogos/
test/                       misma estructura que lib
integration_test/
```

## Riverpod o Bloc

| Criterio | Riverpod | Bloc |
|---|---|---|
| Código por pantalla | Menos | Más: eventos y estados |
| Estado asíncrono | Integrado con `AsyncValue` | Se modela a mano |
| Inyección de dependencias | Incluida | Necesita otra librería |
| Cancelar y liberar | Automático con `autoDispose` | Al cerrar el bloc |
| Trazabilidad de eventos | Buena con observador | Excelente |
| Parecido con la web actual | Alto: proveedores similares a los stores de Zustand | Bajo |
| Equipos grandes | Requiere convenciones | Estructura más estricta |

**Recomendación: Riverpod.** La app es sobre todo consultas, formularios y descargas, donde `AsyncValue` evita el problema actual de un solo `loading` global (REN-05). Además, el equipo ya piensa en stores por módulo. Convendría Bloc si el equipo móvil ya lo domina o si se exige auditar cada evento de la interfaz.

## Librerías propuestas

Las versiones se fijan al iniciar el proyecto, después de revisar mantenimiento y licencia.

| Necesidad | Librería |
|---|---|
| Estado e inyección | `flutter_riverpod`, `riverpod_annotation` |
| Navegación | `go_router` |
| Red | `dio` |
| Modelos | `freezed`, `json_serializable` |
| Almacenamiento seguro | `flutter_secure_storage` |
| Base local | `drift` |
| Formatos e idioma | `intl`, `flutter_localizations` |
| Importes | `decimal`: nunca `double` para dinero |
| Archivos | `file_picker`, `path_provider`, `open_filex`, `share_plus` |
| PDF | `pdfx` |
| Push (versión 2) | `firebase_messaging` |
| Fallas | `sentry_flutter` o `firebase_crashlytics` |
| Pruebas | `flutter_test`, `mocktail`, `integration_test` |

## Navegación

```mermaid
flowchart LR
  A[Arranque] -->|sin sesión| L[Acceso]
  A -->|con sesión| T{Términos aceptados}
  L --> T
  T -->|No| C[Términos]
  C --> H
  T -->|Sí| H[Inicio]
  H --- S[Seguros]
  H --- F[Facturas]
  H --- M[Más]
  S --> SD[Detalle] --> PDF[Certificado]
  S --> NS[Nueva solicitud]
  F --> FD[Detalle]
  M --> CL[Clientes]
  M --> BE[Beneficiarios]
  M --> CU[Mi cuenta]
```

- Barra inferior: Inicio, Seguros, Facturas y Más. Se arma con los `permisos` de `auth/me`.
- `go_router` redirige según la sesión y los permisos. Es solo ayuda visual: decide el servidor.
- Enlaces directos previstos: `/seguros/{id}`, `/facturas/{id}` y `/reset-password`. El último requiere configurar App Links y Universal Links en `sacseguros.cloud`.

## Autenticación móvil

Hoy no es posible usar el API sin cookie (MOV-01). Propuesta:

| Elemento | Diseño |
|---|---|
| Access token | JWT de 15 minutos, solo en memoria |
| Refresh token | Valor aleatorio de 30 días, rotativo, en Keychain o Keystore |
| En el servidor | Tabla de sesiones con hash del token, usuario, dispositivo, plataforma, creación, último uso y revocación |
| Renovación | Cada uso entrega un token nuevo e invalida el anterior |
| Reutilización detectada | Si llega uno ya usado, se revoca la sesión completa |
| Varios dispositivos | Una sesión por dispositivo, con lista y cierre individual |
| Cambio de contraseña o usuario desactivado | Revoca todas las sesiones |
| Biometría | Protege la apertura de la app; no reemplaza la sesión |

```mermaid
sequenceDiagram
  participant A as App
  participant S as API v1
  A->>S: POST /auth/mobile/login
  S-->>A: accessToken y refreshToken
  A->>S: Petición con Bearer
  S-->>A: 401 TOKEN_EXPIRADO
  A->>S: POST /auth/mobile/refresh
  S-->>A: Tokens nuevos
  A->>S: Repite la petición una vez
```

Si varias peticiones reciben 401 a la vez, la app renueva una sola vez y las demás esperan. El interceptor debe manejarlo.

**La web no cambia:** conserva su cookie. El guard aceptará cookie o Bearer.

## Seguridad en la app

- Solo HTTPS; sin excepciones en producción.
- Ningún secreto dentro de la app: llaves de Safelink, SICOFI y Resend se quedan en el servidor.
- Tokens en almacenamiento seguro; nunca en preferencias ni registros.
- PDF descargados en la carpeta privada y eliminados al cerrar sesión.
- Ocultar el contenido en la vista de aplicaciones recientes.
- Ofuscar la versión publicada y guardar los símbolos para leer las fallas.
- La fijación de certificado se puede valorar después. Exige un plan de renovación o deja la app sin servicio.

## Funciones del dispositivo

Solo se proponen las que tienen sustento en lo que hoy hace el sistema.

| Función | ¿Existe en la web? | Para la app |
|---|---|---|
| Ver y descargar PDF | Sí: certificado, factura, cotización y constancia | **Versión 1** |
| Descargar XML, ZIP y Excel | Sí | XML y ZIP, versión 1. Excel se queda en web |
| Subir archivos | Sí: constancia fiscal en PDF; imágenes del inicio | Constancia, versión 1 |
| Correo | Sí, lo envía el servidor | Igual, más compartir desde el teléfono |
| Notificaciones push | No. Hay avisos al iniciar sesión y correos | Versión 2; requiere backend nuevo |
| Cámara | No | Opcional. Hoy el servidor solo lee constancias en PDF |
| Ubicación | **No.** "GPS" en el formulario es un dato del vehículo | No se propone |
| Código QR | El QR del CFDI se genera en el servidor | Solo mostrar; no se encontró necesidad de leer |
| Firma electrónica | No | No se propone |
| Chat o tiempo real | No | No se propone |
| Biometría | No | Opcional, versión 1 |
| Trabajo sin conexión | No | Solo consulta de lo último visto y borradores de solicitud |

## Sin conexión

| Dato | Comportamiento |
|---|---|
| Catálogos | En la base local, con versión y vigencia |
| Listados y detalle | Última copia, con la fecha visible |
| Solicitud de seguro | Borrador local; se envía solo con conexión y acción del usuario |
| Certificar, timbrar, pagar | Nunca sin conexión |

Los envíos llevan `Idempotency-Key` (MOV-02), para que repetir no duplique.

## Ambientes

| Ambiente | Identificador | API |
|---|---|---|
| dev | Sufijo `.dev` | Local o de desarrollo |
| staging | Sufijo `.staging` | Ambiente de pruebas con Safelink y SICOFI de prueba |
| prod | Identificador final | Producción |

La URL se entrega con `--dart-define-from-file`; nunca un secreto. El ambiente de pruebas **no existe todavía en el repositorio** (INF-01).

## Registro y fallas

- En desarrollo, registro detallado; en producción, solo advertencias y errores.
- Nunca registrar tokens, contraseñas, RFC, correos ni cuerpos completos.
- Mostrar el `requestId` en la pantalla de error para que soporte lo busque en el servidor.

## Pruebas

| Nivel | Qué cubre | Meta |
|---|---|---|
| Unitarias | Objetos de valor, conversión de DTO y casos de uso | 80 % de dominio y datos |
| Estado | Carga, error, vacío y sesión vencida | Todas las pantallas |
| Widget | Formularios por pasos y mensajes de error | Pantallas principales |
| Contrato | JSON de ejemplo frente a los DTO | Todos los endpoints v1 usados |
| Integración | Acceso, listado, certificado y nueva solicitud | Cuatro recorridos |

## Etapas

| Etapa | Contenido | Condición para empezar |
|---|---|---|
| 0 | Contrato v1, autenticación móvil y ambiente de pruebas | Fases 1 y 2 del plan terminadas |
| 1 | Proyecto base, acceso, sesión e inicio | Etapa 0 |
| 2 | Seguros y facturas: consulta y descargas | Endpoints paginados |
| 3 | Clientes, beneficiarios y nueva solicitud | Reglas de captura en el servidor (VAL-01) |
| 4 | Piloto con pocos clientes | Monitoreo de fallas activo |
| 5 | Publicación en tiendas | Aviso de privacidad y eliminación de cuenta resueltos |

## Riesgos

| Riesgo | Cómo reducirlo |
|---|---|
| Empezar con el API actual y rehacer después | No iniciar sin la etapa 0 |
| Copiar reglas de precio en la app | Calcular siempre en el servidor (SEG-06) |
| Versiones viejas instaladas | API versionada y aviso de versión mínima |
| Formulario de seguro demasiado largo | Pasos cortos y borrador automático |
| Requisitos de las tiendas | Revisarlos desde la etapa 1 |

## Decisiones pendientes

1. Si la primera versión será solo para clientes o también para personal de SAC.
2. Android, iOS o ambos al inicio.
3. Si el cliente podrá pagar desde la app. Hoy no existe pago en línea en el sistema.
4. Quién recibe las notificaciones y por qué eventos.
