/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      { source: "/experience", destination: "/work", permanent: true },
      {
        source: "/experience/:id",
        destination: "/work/:id",
        permanent: true,
      },
      { source: "/dashboard", destination: "/github", permanent: true },
      { source: "/contributions", destination: "/github", permanent: true },
      { source: "/skills", destination: "/", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
