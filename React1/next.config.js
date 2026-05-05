/** @type {import('next').NextConfig} */
const isDev = process.env.NODE_ENV !== 'production';

const nextConfig = {
  // Static export — Express serves the built files and the API on the same
  // origin, so the Next.js API proxy route and middleware are not needed in
  // production.  Client-side routing still works via the JS bundles.
  // In dev mode we omit `output: 'export'` so that rewrites (API proxy) work.
  ...(isDev ? {} : { output: 'export' }),
  // Disable trailing-slash redirects so Express SPA fallback works cleanly
  trailingSlash: false,
  // In dev mode, proxy /api requests to the Express backend so the React
  // dev server (port 3014) forwards API calls to Express (port 3000).
  ...(isDev
    ? {
        async rewrites() {
          return [
            {
              source: '/api/:path*',
              destination: 'http://localhost:3000/api/:path*',
            },
          ];
        },
      }
    : {}),
};

module.exports = nextConfig;
