// Proxy the backend through the same origin so the browser never needs to hit
// the backend's port directly (no mixed-content, no :8421 in the URL).
// The Next server (which can reach localhost) forwards /sf-api/* → the backend.
const API_TARGET = process.env.SCRAPEFLOW_API_PROXY_TARGET || "http://localhost:8421";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      { source: "/sf-api/:path*", destination: `${API_TARGET}/:path*` },
    ];
  },
};

export default nextConfig;
