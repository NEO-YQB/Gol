/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}", // تمام فایل‌های داخل src را بررسی کن
  ],
  theme: {
    extend: {
      colors: {
        nude: {
          50: '#F9F7F2',
          100: '#F0EBE0',
          200: '#E6DDD0',
          800: '#5C5446',
        },
        primary: "#D65A84",
      },
      fontFamily: {
        sans: ['Vazirmatn', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
