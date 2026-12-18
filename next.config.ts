import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Keep config minimal — custom Cache-Control headers fought the apps host CDN
     and mixed with rapid publishes to leave browsers on unstyled shells. */
  serverExternalPackages: ["@electric-sql/pglite"],
};

export default nextConfig;
