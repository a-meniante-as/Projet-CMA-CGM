/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    // Retirer ignoreBuildErrors pour détecter les erreurs TypeScript
    // Les erreurs doivent être corrigées avant le build
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
