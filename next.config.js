const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === 'development',
  runtimeCaching: [
    {
      urlPattern: /^https:\/\/www\.youtube\.com\/.*/,
      handler: 'CacheFirst',
      options: {
        cacheName: 'youtube-cache',
        expiration: {
          maxEntries: 50,
          maxAgeSeconds: 60 * 60 * 24 // 24 hours
        }
      }
    },
    {
      // YouTube 썸네일 이미지 캐싱 (i.ytimg.com, i1~i9.ytimg.com)
      urlPattern: /^https:\/\/i\d*\.ytimg\.com\/.*/,
      handler: 'CacheFirst',
      options: {
        cacheName: 'youtube-thumbnail-cache',
        expiration: {
          maxEntries: 200,
          maxAgeSeconds: 60 * 60 * 24 * 7 // 7 days
        }
      }
    },
    {
      urlPattern: /^https:\/\/www\.googleapis\.com\/.*/,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'youtube-api-cache',
        expiration: {
          maxEntries: 50,
          maxAgeSeconds: 60 * 60 // 1 hour
        }
      }
    }
  ]
})

/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  // Replit serves the preview through a proxied iframe. Keep both the
  // workspace domain and the local preview origin allowed for HMR.
  allowedDevOrigins: [
    'localhost:5000',
    'localhost',
    '127.0.0.1:5000',
    '127.0.0.1',
    process.env.REPLIT_DEV_DOMAIN,
    '*.replit.dev',
    '*.repl.co',
  ].filter(Boolean),
  webpack: (config, { dev }) => {
    if (dev) {
      config.watchOptions = {
        ...config.watchOptions,
        ignored: ['**/.local/**', '**/.git/**', '**/node_modules/**'],
      }
    }
    return config
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'assets.coingecko.com' },
      { protocol: 'https', hostname: 'coin-images.coingecko.com' },
      // YouTube 썸네일 도메인 - i.ytimg.com, i1~i9.ytimg.com 모두 허용
      { protocol: 'https', hostname: '**.ytimg.com' },
      // YouTube 채널 아이콘 도메인
      { protocol: 'https', hostname: 'yt3.ggpht.com' },
      { protocol: 'https', hostname: '**.ggpht.com' },
    ],
  },
  async headers() {
    return []
  },
  async redirects() {
    return [
      { source: '/stablecoin-tracker', destination: '/stablecoins', permanent: true },
      { source: '/youtube', destination: '/news', permanent: false },
      { source: '/trending', destination: '/news', permanent: false },
      { source: '/social', destination: '/news', permanent: false },
      { source: '/with-ai', destination: '/topic', permanent: false },
      { source: '/whale-tracker', destination: '/money-tracker', permanent: false },
      { source: '/money-tracker/global-equity', destination: '/money-tracker', permanent: false },
      { source: '/money-tracker/onchain-cohorts', destination: '/money-tracker', permanent: false },
      { source: '/money-tracker/exchange-netflow', destination: '/money-tracker', permanent: false },
      { source: '/aggregator', destination: '/news', permanent: true },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.bitebi.com' }],
        destination: 'https://bitebi.com/:path*',
        permanent: true,
      },
    ]
  },
  async rewrites() {
    return [
      {
        source: '/stablecoin',
        destination: '/stablecoins'
      }
    ]
  }
}

module.exports = withPWA(nextConfig)
