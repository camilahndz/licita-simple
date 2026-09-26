import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Incluye los datos de ejemplo al publicar (en Vercel), pero no el caché local.
  outputFileTracingIncludes: {
    "/**": ["./data/*.json", "./data/*.csv"],
  },
};

export default nextConfig;
