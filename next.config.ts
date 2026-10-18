import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  
  experimental: {
    staleTimes: {
      dynamic: 120, // Keeps dynamic pages cached in the router cache for 2 minutes (prevents refetch on tab focus)
      static: 180,  // Keeps static pages cached for 3 minutes
    },
  },

  async rewrites() {
    return [
      {
        // 🟢 The Secret URL: http://aiseeker.online/control-center
        source: '/control-center',
        
        // 🟢 The actual folder: src/app/(admin)/admin
        destination: '/admin',
      },
    ];
  },
};

export default nextConfig;
