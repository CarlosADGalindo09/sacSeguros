//URL DEL BACKEND. EN PRODUCCION SE DEFINE NEXT_PUBLIC_API_URL EN EL .env DEL FRONTEND
//(EJ. NEXT_PUBLIC_API_URL=https://sacseguros.cloud/api) SIN TENER QUE MODIFICAR ESTE ARCHIVO
export const host={
    secret: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api',
}
