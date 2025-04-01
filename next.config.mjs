/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    images: {
      remotePatterns: [
        {
          protocol: 'https',
          hostname: 'supabase.digii.vn',
          pathname: '/storage/v1/object/public/image/**',
        },
      ],
    },
  };
  
  export default nextConfig;