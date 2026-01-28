import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

export async function middleware(req:NextRequest){
    //const cookieToken = await getToken({req,secret:'!n@th4L1A/5Of1a).<4rL05>-P3rL4!'});
    const cookieToken = req.cookies.get('tokenCookieUser')?.value;

    if (cookieToken===undefined) {
      return NextResponse.redirect(new URL('/auth/login', req.url));
    } 

    try {
      const {payload} = await jwtVerify(cookieToken,new TextEncoder().encode(process.env.SECRET_JWT))
      return NextResponse.next();
    } catch (error) {
      return NextResponse.redirect(new URL('/auth/login', req.url));
    }
}

export const config = {
  matcher: ['/','/dashboards','/configuracion/:path*','/catalogos/:path*','/cotizaciones/:path*','/facturas/:path*','/reportes/:path*','/seguros/:path*'], // Rutas que quieres proteger
};