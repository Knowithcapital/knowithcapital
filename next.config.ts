import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Native/worker-based PDF rendering must load from node_modules, not the bundle
  serverExternalPackages: ['@napi-rs/canvas', 'unpdf'],
  // The tracker page template is read from disk at request time, so it must ship with that route
  outputFileTracingIncludes: {
    '/api/v1/quarterly-results/frame': ['./src/lib/tracker/template.html'],
    // PDF → article conversion renders pages with canvas and resizes them with sharp. Both load native
    // Linux binaries (libvips, canvas) at runtime that the file tracer leaves out of the deployed function,
    // which made every conversion on Vercel fail with "libvips-cpp.so … cannot open shared object file".
    '/api/v1/insights/convert': [
      './node_modules/sharp/**/*',
      './node_modules/@img/sharp-linux-x64/**/*',
      './node_modules/@img/sharp-libvips-linux-x64/**/*',
      './node_modules/@napi-rs/canvas/**/*',
      './node_modules/@napi-rs/canvas-linux-x64-gnu/**/*',
    ],
  },
  async redirects() {
    return [
      // Products was merged into Services
      { source: '/products', destination: '/services', permanent: true },
    ];
  },
};

export default nextConfig;
