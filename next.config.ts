import type { NextConfig } from "next";

const config: NextConfig = {
  async headers() {
    return [{ source: "/frames/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }] }];
  },
};
export default config;
