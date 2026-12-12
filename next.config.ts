import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 응답에 X-Powered-By: Next.js를 싣지 않는다.
  poweredByHeader: false,
  allowedDevOrigins: ["127.0.0.1"],
  reactStrictMode: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.samsung.com",
        pathname: "/sec/smartphones/**",
      },
      {
        protocol: "https",
        hostname: "cdsassets.apple.com",
        pathname: "/live/7WUAS350/images/tech-specs/**",
      },
    ],
  },
};

export default nextConfig;
