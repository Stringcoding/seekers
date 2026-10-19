import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  
  // 🟢 THIS REMOVES THE GRID ICON
  devIndicators: false,

  experimental: {
    staleTimes: {
      dynamic: 120,
      static: 180,
    },
  },

  async rewrites() {
    return [
      { source: '/control-center', destination: '/admin' },
      { source: '/control-center/:path*', destination: '/admin/:path*' },
    ];
  },
};

export default nextConfig;
