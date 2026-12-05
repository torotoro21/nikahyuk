import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return {
      fallback: [
        {
          source: "/uploads/:file*",
          destination: "/api/upload?file=:file*",
        },
      ],
    };
  },
};

export default nextConfig;
