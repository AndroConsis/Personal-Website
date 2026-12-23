import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    unoptimized: true,
  },
  output: 'export',
  // Emit <route>/index.html so GitHub Pages serves /route/ and redirects /route to it.
  trailingSlash: true,
  transpilePackages: ['motion'],
};

export default nextConfig;
