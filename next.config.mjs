/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      // Whitelist common news sources and social media for image optimization
      { hostname: 'www.elespectador.com' },
      { hostname: '**.bbc.com' },
      { hostname: '**.nytimes.com' },
      { hostname: '**.theguardian.com' },
      { hostname: '**.reuters.com' },
      { hostname: '**.apnews.com' },
      // Add other common domains if needed
    ],
  },
};

export default nextConfig;
