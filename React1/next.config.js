/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  // API proxying is handled by the catch-all route handler at
  // src/app/api/[...path]/route.ts instead of rewrites(), which can
  // silently drop the request body for PUT/PATCH/DELETE to external hosts.
};

module.exports = nextConfig;
