# 15. Checklist de preparación para Flutter

La app no debe comenzar hasta que los bloques **obligatorios** estén completos. Estado al 11 de diciembre de 2026.

`[x]` cumple hoy · `[ ]` pendiente

## A. Seguridad (obligatorio)

- [x] `auth/register` retirado (SEG-01)
- [x] Jerarquía de perfiles validada en el servidor (SEG-02)
- [ ] Secreto de sesión rotado y distinto por ambiente (SEG-03)
- [x] Perfil 3 limitado a su cliente base en todas las lecturas (SEG-04)
- [x] Perfil 3 limitado a su cliente base en todas las escrituras (SEG-05)
- [x] Timbrado, cancelación y pagos bloqueados para perfil 3 (SEG-07)
- [x] `proceso/:id` retirado (SEG-08)
- [ ] Límite de intentos en rutas públicas (SEG-10)
- [x] Usuario activo y perfil comprobados en cada petición
- [x] Contraseñas con bcrypt
- [x] Descargas de documentos con validación de propiedad

## B. Reglas en el servidor (obligatorio)

- [x] Precio, IVA y estatus calculados en el servidor (SEG-06)
- [ ] Captura de seguros validada por tipo de solicitud (VAL-01)
- [ ] Arreglos validados (VAL-02)
- [ ] Edición, certificación y eliminación limitadas por estatus (BD-01, BD-02, VAL-07)
- [ ] Doble timbrado imposible (BD-03)
- [ ] Saldos correctos al cancelar (BD-04)
- [x] Comisiones calculadas en el servidor
- [x] Facturas libres calculadas en el servidor
- [x] Abonos validados contra saldo, cliente y estatus

## C. Autenticación móvil (obligatorio)

- [ ] El guard acepta Bearer sin cookie (MOV-01)
- [ ] Inicio de sesión, renovación y cierre para móvil
- [ ] Tabla de sesiones por dispositivo
- [ ] Revocación al cambiar contraseña (SEG-14)
- [ ] La sesión web sigue funcionando igual

## D. Contrato del API (obligatorio)

- [ ] Rutas `/api/v1` (ARQ-01)
- [ ] OpenAPI publicado y revisado
- [ ] Formato único de respuesta y error (ERR-01)
- [ ] Tipos consistentes de fecha, importe y booleano (MOV-03)
- [ ] Sin escrituras con GET en v1 (SEG-13)
- [ ] `Idempotency-Key` en seguros, facturas y pagos (MOV-02)

## E. Rendimiento para móvil (obligatorio)

- [ ] Seguros y facturas paginados y con filtros (REN-02)
- [ ] Listados con columnas resumidas, separados del detalle
- [ ] Consulta de un código postal, no del catálogo (REN-01)
- [ ] Puertos, buques y mercancías con búsqueda en el servidor
- [ ] Índices aplicados después de repetir `EXPLAIN` (BD-10)
- [ ] Tiempo límite en Safelink y SICOFI (ERR-03)

## F. Operación (obligatorio)

- [ ] Respaldo con restauración probada (INF-02)
- [ ] Ambiente de pruebas con Safelink y SICOFI de prueba (INF-01)
- [ ] Punto de salud y alertas (INF-04)
- [ ] Verificación automática antes de publicar (INF-03)
- [ ] Pruebas de acceso, precio y facturación (PRU-01)

## G. Documentación

- [x] Inventario de módulos web (08)
- [x] Inventario del API (09)
- [x] Reglas de negocio (10)
- [x] Mapeo de web a Flutter (12)
- [x] Propuesta de contratos (13)
- [ ] Contratos aprobados por el equipo
- [ ] Reglas pendientes confirmadas por el negocio

## H. Decisiones de la dirección

- [ ] Usuarios y alcance de la primera versión
- [ ] Plataformas iniciales
- [ ] Cuentas de Google Play y App Store a nombre de la empresa
- [ ] Aviso de privacidad y proceso de eliminación de cuenta
- [ ] Diseño e identidad de la app
- [ ] Responsable de soporte móvil

## Criterio para autorizar el inicio

1. Bloques A a F completos y comprobados en el ambiente de pruebas.
2. Contrato v1 congelado para acceso, seguros y facturas.
3. La web funciona sin cambios visibles después de las correcciones.
4. Decisiones del bloque H registradas.

**Resultado actual: no cumple.** Lo que está listo es la base de autenticación, las descargas protegidas y la documentación.
