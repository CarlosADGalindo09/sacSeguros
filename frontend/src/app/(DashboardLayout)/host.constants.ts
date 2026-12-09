//URL DEL BACKEND. EN PRODUCCION SE DEFINE NEXT_PUBLIC_API_URL EN EL .env DEL FRONTEND
//(EJ. NEXT_PUBLIC_API_URL=https://sacseguros.cloud/api) SIN TENER QUE MODIFICAR ESTE ARCHIVO
export const host={
    secret: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api',
}


//URL PUBLICA DE UN ARCHIVO SUBIDO AL BACKEND (EJ. /uploads/archivo.pdf -> https://dominio/api/uploads/archivo.pdf).
//SI YA VIENE CON LA URL COMPLETA SE DEJA IGUAL.
export const urlArchivoApi = (ruta?: string): string => {
    if (!ruta) return '';
    if (/^https?:\/\//i.test(ruta)) return ruta;
    return `${host.secret}${ruta.startsWith('/') ? ruta : `/${ruta}`}`;
}
