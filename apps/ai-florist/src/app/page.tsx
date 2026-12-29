"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Play, ArrowRight, Sparkles, Loader2 } from "lucide-react";

export default function Home() {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // دریافت آدرس ویدئو از تنظیمات عمومی (بدون فراخوانی API ادمین)
    fetch("/api/public/config")
      .then((res) => res.json())
      .then((data) => {
        if (data?.homepage_video_url) setVideoUrl(data.homepage_video_url);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden bg-[#F0EBE0]">
      
      {/* المان‌های تزئینی */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-white/40 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none" />

      <div className="max-w-5xl w-full z-10 flex flex-col items-center gap-10">
        
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/50 border border-white/60 shadow-sm text-sm font-medium text-[#5C5446] mb-2">
            <Sparkles className="w-4 h-4 text-[#D65A84]" />
            <span>طراحی هوشمند گل و هدیه با Golify</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-800">
            خالق لحظه‌های <span className="text-[#D65A84]">خاص</span> باشید
          </h1>
        </div>

        {/* بخش ویدیو آموزشی (داینامیک) */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative w-full max-w-3xl aspect-video bg-white rounded-3xl shadow-2xl border-4 border-white overflow-hidden group"
        >
          {loading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                <Loader2 className="animate-spin text-primary" />
            </div>
          ) : videoUrl ? (
            <video 
                src={videoUrl} 
                controls 
                className="w-full h-full object-cover"
                poster="/video-poster.jpg" // می‌توانید یک پوستر پیش‌فرض بگذارید
            />
          ) : (
            <div className="absolute inset-0 bg-gray-200 flex flex-col items-center justify-center text-gray-400">
                <Play className="w-12 h-12 mb-2 opacity-20" />
                <p>ویدئویی آپلود نشده است</p>
            </div>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Link 
            href="/design/step-1" 
            className="group flex items-center gap-3 px-10 py-5 bg-gray-900 text-white rounded-2xl text-xl font-bold shadow-xl hover:bg-[#D65A84] transition-all duration-300"
          >
            شروع طراحی اختصاصی
            <ArrowRight className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
          </Link>
        </motion.div>

      </div>
    </main>
  );
}