/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  productionBrowserSourceMaps: false,
  serverComponentsExternalPackages: ['pg', 'drizzle-orm'],
};

export default nextConfig;