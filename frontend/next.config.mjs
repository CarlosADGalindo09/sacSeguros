//LAS IMAGENES SUBIDAS (HOME) SE SIRVEN DESDE EL BACKEND EN <NEXT_PUBLIC_API_URL>/uploads/...
//EJ. https://sacseguros.cloud/api/uploads/archivo.png. next/image SOLO CARGA IMAGENES DE ORIGENES PERMITIDOS AQUI.
const urlApi = new URL(process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api');

//SEG-19: ENCABEZADOS DE SEGURIDAD DEL FRONTEND (HELMET SOLO CUBRE LAS RESPUESTAS DEL API).
//- NINGUNA PAGINA AJENA PUEDE MOSTRAR EL SISTEMA DENTRO DE UN IFRAME (CLICKJACKING); LOS IFRAMES PROPIOS SIGUEN FUNCIONANDO.
//- LA CSP VA EN MODO SOLO REPORTE: NO BLOQUEA NADA, SOLO AVISA EN LA CONSOLA DEL NAVEGADOR LO QUE BLOQUEARIA. CUANDO NO
//  APAREZCAN AVISOS EN EL USO NORMAL SE CAMBIA A Content-Security-Policy PARA QUE SE APLIQUE.
//- HSTS SE DEFINE EN NGINX, QUE ES QUIEN ATIENDE HTTPS (VER LA GUIA DEL SERVIDOR).
const ICONIFY = 'https://api.iconify.design https://api.simplesvg.com https://api.unisvg.com';
const politicaContenido = [
  "default-src 'self'",
  //NEXT NECESITA SCRIPTS EN LINEA PARA HIDRATAR LA PAGINA
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${urlApi.origin}`,
  "font-src 'self' data:",
  `connect-src 'self' ${urlApi.origin} ${ICONIFY}`,
  //VISTA PREVIA DE PDF (blob:) Y LAS PAGINAS DE CATALOGO DE ICONOS
  "frame-src 'self' blob: https://icon-sets.iconify.design https://tabler-icons.io",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join('; ');

const encabezadosSeguridad = [
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Content-Security-Policy-Report-Only', value: politicaContenido },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: false,
    devIndicators:false,
    //NO ANUNCIA QUE EL SITIO USA NEXT.JS
    poweredByHeader: false,
    images: {
    remotePatterns: [
      {
        protocol: urlApi.protocol.replace(':', ''),
        hostname: urlApi.hostname,
        port: urlApi.port,
        pathname: `${urlApi.pathname.replace(/\/$/, '')}/uploads/**`,
      },
    ],
  },
  async headers() {
    return [{ source: '/:path*', headers: encabezadosSeguridad }];
  },
};

export default nextConfig;
