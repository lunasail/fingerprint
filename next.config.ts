import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  experimental: {
    optimizePackageImports: ["@fingerprintjs/fingerprintjs-pro-react", "@iconify/react"],
  },
};

export default nextConfig;
