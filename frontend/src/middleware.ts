import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { decodeJwt } from "jose";

const NOMBRE_COOKIE = "tokenCookieUser";

const redirigirLogin = (req: NextRequest) => {
  const response = NextResponse.redirect(new URL("/auth/login", req.url));
  //SE BORRA LA COOKIE INVALIDA O EXPIRADA PARA QUE NO SE REUTILICE UNA SESION ANTERIOR
  response.cookies.delete(NOMBRE_COOKIE);
  return response;
};

//SEG-18: EL FRONTEND YA NO GUARDA EL SECRETO CON EL QUE SE FIRMAN LAS SESIONES (SECRET_JWT), ASI QUE NO PUEDE CREAR TOKENS.
//EL MIDDLEWARE SOLO REVISA QUE EXISTA LA COOKIE, QUE TENGA FORMA DE TOKEN Y QUE NO HAYA VENCIDO, PARA NO MOSTRAR PANTALLAS A
//QUIEN NO INICIO SESION. LA FIRMA LA VERIFICA EL BACKEND EN CADA PETICION: SessionProvider CONSULTA /auth/me AL CARGAR Y
//CUALQUIER 401 MANDA AL LOGIN, POR LO QUE UNA COOKIE FALSA NO OBTIENE NINGUN DATO
export async function middleware(req: NextRequest) {
  const cookieToken = req.cookies.get(NOMBRE_COOKIE)?.value;

  if (!cookieToken) {
    return redirigirLogin(req);
  }

  try {
    const { exp } = decodeJwt(cookieToken);
    if (typeof exp === "number" && exp * 1000 <= Date.now()) {
      return redirigirLogin(req);
    }
    return NextResponse.next();
  } catch {
    return redirigirLogin(req);
  }
}

export const config = {
  matcher: ['/','/dashboards','/configuracion/:path*','/catalogos/:path*','/cotizaciones/:path*','/facturas/:path*','/reportes/:path*','/seguros/:path*'], // Rutas que quieres proteger
};
