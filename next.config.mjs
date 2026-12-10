/** @type {import('next').NextConfig} */

// STATIC_EXPORT=1 → paylaşımlı hosting (FTP) için tamamen statik site üretir (out/).
// Değilse tam sürüm (SSR + /api + /admin) çalışır; Node.js destekli bir sunucuda kullanılır.
const isStatic = process.env.STATIC_EXPORT === "1";

const nextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  ...(isStatic
    ? { output: "export", trailingSlash: true, images: { unoptimized: true } }
    : {
        async headers() {
          return [
            {
              source: "/(.*)",
              headers: [
                { key: "X-Content-Type-Options", value: "nosniff" },
                { key: "X-Frame-Options", value: "SAMEORIGIN" },
                { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
                { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
              ],
            },
          ];
        },
      }),
};
export default nextConfig;
