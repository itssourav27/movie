/** @type {import('next').NextConfig} */
const nextConfig = {
  // Allow poster images from OMDb's image host
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "m.media-amazon.com",
      },
      {
        protocol: "https",
        hostname: "image.tmdb.org",
      },
    ],
  },
};

export default nextConfig;
