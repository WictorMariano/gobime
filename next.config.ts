import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  async redirects() {
    return [
      {
        source: "/idealizador",
        destination: "/",
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "shrug-person-78902957.figma.site",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "motionsites.ai",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.higgs.ai",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
