/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@cyber-arena/simulation-engine"],
  webpack: (config) => {
    config.resolve.extensionAlias = {
      ".js": [".ts", ".tsx", ".js"],
    };
    return config;
  },
};

module.exports = nextConfig;
