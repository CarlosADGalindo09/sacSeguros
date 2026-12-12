# SAC · Frontend

Web de SAC hecha con Next.js 15, React 19, Flowbite y Tailwind. Consume el API de `../backend`.

## Requisitos

- Node 22
- El backend corriendo (por omisión en `http://localhost:4000`)

## Puesta en marcha

```bash
npm ci
cp .env.example .env   # NEXT_PUBLIC_API_URL apunta al API
npm run dev            # http://localhost:3000
```

## Comandos

| Comando | Para qué |
| --- | --- |
| `npm run dev` | Desarrollo con recarga |
| `npm run build` y `npm start` | Compilar y arrancar en producción |
| `npm run iconos` | Vuelve a generar `src/lib/iconos/iconos-sac.json` con los iconos que usa el código |
| `npm run iconos:revisar` | Avisa si algún icono usado no está en la colección local |

## Iconos

Los iconos se importan siempre desde `@/lib/iconos` (no desde `@iconify/react`): se sirven desde el
propio bundle, sin pedirlos a internet. Al usar un icono nuevo hay que correr `npm run iconos`;
si no, el icono no se dibuja.

## Dónde está cada cosa

- `src/app/(DashboardLayout)/<módulo>/`: pantallas y su store de zustand en `context/`
- `src/app/auth/`: inicio de sesión, recuperación de contraseña y sesión (`SessionProvider`)
- `src/app/components/tabla-sac/`: tabla común, paginación y filtros
- `src/lib/`: utilidades compartidas (http, listados paginados, contraseña, iconos)
- `../docs/auditoria/`: auditoría, reglas de negocio y bitácora de cada fase
