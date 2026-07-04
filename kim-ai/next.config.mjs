/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ["chromadb", "@prisma/client"],
  },
};

export default nextConfig;
