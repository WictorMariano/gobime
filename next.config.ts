import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async rewrites() {
    return {
      afterFiles: [{ source: '/p/:slug', destination: '/p/:slug/index.html' }],
    };
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'shrug-person-78902957.figma.site' },
      { protocol: 'https', hostname: 'motionsites.ai' },
      { protocol: 'https', hostname: 'images.higgs.ai' },
    ],
  },
  outputFileTracingExcludes: {
    '/*': ['./data/**/*', './tests/**/*', './.env*'],
  },
};

export default nextConfig;
