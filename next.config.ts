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
};

export default nextConfig;
