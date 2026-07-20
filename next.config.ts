// next.config.js
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com', 
      },
    ],
  },
  allowedDevOrigins: ['192.168.1.46'],
  reactStrictMode: false,  
}

module.exports = nextConfig