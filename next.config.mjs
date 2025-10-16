/** @type {import("next").NextConfig} */
const nextConfig = {
  // Removido output: 'export' para funcionar no Vercel
  trailingSlash: true,
  images: {
    unoptimized: true
  }
};

export default nextConfig;

