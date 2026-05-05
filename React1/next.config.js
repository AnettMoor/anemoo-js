/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export — Express serves the built files and the API on the same
  // origin, so the Next.js API proxy route and middleware are not needed in
  // production.  Client-side routing still works via the JS bundles.
  output: 'export',
  // Disable trailing-slash redirects so Express SPA fallback works cleanly
  trailingSlash: false,
};

module.exports = nextConfig;
