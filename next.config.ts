import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/projects",
        destination: "https://projects.spinellirealestate.com.au/",
        permanent: false,
      },
      {
        source: "/projects/:path*",
        destination: "https://projects.spinellirealestate.com.au/:path*",
        permanent: false,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "agentboxcdn.com.au",
      },
    ],
  },
};

export default nextConfig;
