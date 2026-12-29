import type { Metadata } from "next";
import { Providers } from "./providers"; // ایمپورت فایل جدید
import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "AI Florist | طراحی هوشمند",
  description: "سیستم طراحی گل با هوش مصنوعی",
  // دستور به تمامی موتورهای جستجو برای عدم ایندکس و عدم دنبال کردن لینک‌ها
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true, 
      "max-video-preview": -1,
      "max-image-preview": "none",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl">
      <body>
        <Providers>
            {children}
            <Toaster 
              position="top-center" 
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#333',
                  color: '#fff',
                  fontFamily: 'inherit'
                },
              }}
            />
        </Providers>
      </body>
    </html>
  );
}