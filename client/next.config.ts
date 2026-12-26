import type { NextConfig } from "next";

const apiUrl = (
  process.env.API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  ""
).replace(/\/$/, "");

if (!apiUrl) {
  throw new Error(
    "Set API_URL or NEXT_PUBLIC_API_URL to the Express server URL.",
  );
}

const nextConfig: NextConfig = {
  reactCompiler: true,
  images: {
    // Carousel photos carry a content-hash query (?v=...) for cache busting,
    // so allow query strings for /carousel/** only.
    localPatterns: [
      { pathname: "/carousel/**" },
      { pathname: "/**", search: "" },
    ],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "*.ytimg.com",
      },
      {
        protocol: "https",
        hostname: "img.youtube.com",
      },
      {
        protocol: "https",
        hostname: "yt3.ggpht.com",
      },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${apiUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
