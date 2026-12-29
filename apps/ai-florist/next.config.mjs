/** @type {import('next').NextConfig} */
const nextConfig = {
  swcMinify: false,
  compress: false, // این خط را اضافه کنید (جلوگیری از تداخل با آپاچی)
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
