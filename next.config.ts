import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  experimental: {
    staleTimes: {
      dynamic: 120,
      static: 180,
    },
  },

  async rewrites() {
    return [
      {
        // 🟢 The main route
        source: '/control-center',
        destination: '/admin',
      },
      {
        // 🟢 The wildcard for ALL sub-routes (e.g., /control-center/seo)
        source: '/control-center/:path*',
        destination: '/admin/:path*',
      },
    ];
  },
};

export default nextConfig;
