//LAS IMAGENES SUBIDAS (HOME) SE SIRVEN DESDE EL BACKEND EN <NEXT_PUBLIC_API_URL>/uploads/...
//EJ. https://sacseguros.cloud/api/uploads/archivo.png. next/image SOLO CARGA IMAGENES DE ORIGENES PERMITIDOS AQUI.
const urlApi = new URL(process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api');

/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: false,
    devIndicators:false,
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
};

export default nextConfig;
