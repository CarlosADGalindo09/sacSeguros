/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: false,
    devIndicators:false,
    images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'sacseguros.cloud',
        port: '4000',
        pathname: '/uploads/**',
      }, 
      /* {
        protocol: 'http',
        hostname: 'localhost',
        port: '4000',
        pathname: '/uploads/**',
      }, */
    ],
  },
};

export default nextConfig;
