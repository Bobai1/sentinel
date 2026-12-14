/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      { source: "/services", destination: "/about#services", permanent: false },
      { source: "/case-studies", destination: "/about#work", permanent: false },
      { source: "/team", destination: "/about#team", permanent: false },
      { source: "/why-perseus", destination: "/about#why", permanent: false },
    ];
  },
  output: "standalone",
  poweredByHeader: false,
  serverExternalPackages: ["better-sqlite3"],
};

export default nextConfig;
