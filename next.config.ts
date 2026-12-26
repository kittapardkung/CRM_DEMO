import type { NextConfig } from "next";

// Showroom preview (public/showroom): on any non-production build, `/` and the
// five model URLs serve the new design at their real addresses. Production
// never gets these rewrites, so this file is safe even if merged early.
const isPreview = process.env.VERCEL_ENV !== 'production';
const showroomModels = 'porta|darion|binguo|ekxion|mini-ev-gen5';

const nextConfig: NextConfig = {
  async rewrites() {
    if (!isPreview) return [];
    return {
      beforeFiles: [
        { source: '/', destination: '/showroom/index.html' },
        { source: `/models/:slug(${showroomModels})`, destination: '/showroom/models/:slug.html' },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async headers() {
    if (!isPreview) return [];
    return [
      { source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      { source: '/showroom/g/:file*', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }] },
    ];
  },
  images: {
    // Every real photo on the site is served through next/image (ImageSlot,
    // VehicleVisuals, the homepage hero) — this makes it hand each browser
    // the smallest format it supports (AVIF first, WebP next, original as
    // the last resort) instead of always shipping the source JPG/PNG.
    formats: ['image/avif', 'image/webp'],
  },
  async redirects() {
    return [
      // The new-model page briefly shipped under the wrong slug (named
      // after the Indonesia-market name, "AIRA EV") before the dealer
      // confirmed the Thailand market name is "WULING MINI EV" — permanent
      // redirect in case it was crawled or linked in that short window.
      // (Slug kept as mini-ev-gen5 — only the displayed name changed.)
      { source: '/models/aira', destination: '/models/mini-ev-gen5', permanent: true },
    ];
  },
};

export default nextConfig;
