import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const NOMBRE_COOKIE = "tokenCookieUser";

const redirigirLogin = (req: NextRequest) => {
  const response = NextResponse.redirect(new URL("/auth/login", req.url));
  //SE BORRA LA COOKIE INVALIDA O EXPIRADA PARA QUE NO SE REUTILICE UNA SESION ANTERIOR
  response.cookies.delete(NOMBRE_COOKIE);
  return response;
};

export async function middleware(req: NextRequest) {
  const cookieToken = req.cookies.get(NOMBRE_COOKIE)?.value;

  if (!cookieToken) {
    return redirigirLogin(req);
  }

  try {
    await jwtVerify(cookieToken, new TextEncoder().encode(process.env.SECRET_JWT));
    return NextResponse.next();
  } catch {
    return redirigirLogin(req);
  }
}

export const config = {
  matcher: ['/','/dashboards','/configuracion/:path*','/catalogos/:path*','/cotizaciones/:path*','/facturas/:path*','/reportes/:path*','/seguros/:path*'], // Rutas que quieres proteger
};
