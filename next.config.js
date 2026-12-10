/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  images: {
    formats: ['image/avif', 'image/webp'],
    qualities: [75, 100],
  },
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.thekungfulegacy.com' }],
        destination: 'https://thekungfulegacy.com/:path*',
        permanent: true,
      },
    ]
  },
}

module.exports = nextConfig
