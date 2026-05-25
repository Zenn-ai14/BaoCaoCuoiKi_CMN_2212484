import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  /* config options here */
  serverExternalPackages: [],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'thuvientrithuc.net',
      },
      {
        protocol: 'https',
        hostname: '*.supabase.co',
      },
      {
        protocol: 'https',
        hostname: 'cf.shopee.vn',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: '*.mm.bing.net',
      },
      {
        protocol: 'https',
        hostname: 'www.reader.com.vn',
      },
      {
        protocol: 'https',
        hostname: 'www.bing.com',
      },
      {
        protocol: 'https',
        hostname: 'th.bing.com',
      },
      {
        protocol: 'https',
        hostname: 'sachhay24h.com',
      },
      {
        protocol: 'https',
        hostname: 'nhasachnamlong.vn',
      },
      {
        protocol: 'https',
        hostname: 'dtv-ebook.com.vn',
      },
      {
        protocol: 'https',
        hostname: '*.fbcdn.net',
      },
    ],
  },
  experimental: {
    serverActions: {
      // Allowed origins for server actions. Vercel usually handles this, 
      // but if you have custom domains, you might need to add them here.
      // removed restrictive local origins.
    }
  },
  allowedDevOrigins: ['192.168.1.14', 'localhost'],
};

export default nextConfig;
