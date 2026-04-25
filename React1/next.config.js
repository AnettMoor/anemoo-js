/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'https://taltech.akaver.com/api/:path*',
      },
    ];
  },
};

module.exports = nextConfig;
