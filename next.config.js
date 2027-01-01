/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      ["/about", "/#experience"],
      ["/work", "/#projects"],
      ["/contact", "/#contact"],
      ["/github", "/"],
      ["/experience", "/#projects"],
      ["/experience/:id", "/work/:id"],
      ["/dashboard", "/"],
      ["/contributions", "/"],
      ["/skills", "/"],
    ].map(([source, destination]) => ({
      source,
      destination,
      permanent: true,
    }));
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
