import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cloud Run 向け: 最小ランタイム (.next/standalone/server.js) を生成する
  output: "standalone",
};

export default nextConfig;
