"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Loader2, Check, Palette } from "lucide-react";

// تعریف تایپ
interface FlowerColor {
  id: number;
  name: string;
  hexCode: string;
}

function Step6Content() {
  const searchParams = useSearchParams();
  // دریافت تمام پارامترهای مراحل قبل
  const catId = searchParams.get("catId");
  const sizeId = searchParams.get("sizeId");
  const shapeId = searchParams.get("shapeId");
  const styleId = searchParams.get("styleId");
  const flowerId = searchParams.get("flowerId");
  
  const router = useRouter();

  const [colors, setColors] = useState<FlowerColor[]>([]);
  const [loading, setLoading] = useState(true);

  // دریافت اطلاعات رنگ‌ها
  useEffect(() => {
    if (!flowerId) {
      router.push("/design/step-1");
      return;
    }

    async function fetchData() {
      try {
        const res = await fetch(`/api/flowers/${flowerId}/colors`);
        if (!res.ok) throw new Error("Failed");
        const data = await res.json();
        setColors(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [flowerId, router]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <span className="text-gray-500">در حال بررسی رنگ‌بندی گل‌ها...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center w-full max-w-4xl mx-auto">
      
      {/* هدر */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/60 backdrop-blur-md rounded-full text-sm font-bold text-nude-800 mb-4 border border-white shadow-sm">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
          مرحله ۶ از ۱۱
        </div>
        <h1 className="text-3xl md:text-5xl font-bold text-nude-800 mb-4">
          انتخاب رنگ گل
        </h1>
        <p className="text-gray-600 text-lg">
          چه رنگی برای گل اصلی شما جذاب‌تر است؟
        </p>
      </motion.div>

      {/* لیست رنگ‌ها */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 w-full px-4 justify-items-center">
        {colors.map((color, index) => (
          <motion.div
            key={color.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            className="w-full"
          >
            <Link
              // ارسال colorId به مرحله بعد (گل‌های فرعی)
              href={`/design/step-7?catId=${catId}&sizeId=${sizeId}&shapeId=${shapeId}&styleId=${styleId}&flowerId=${flowerId}&colorId=${color.id}`}
              className="group flex flex-col items-center gap-4"
            >
              {/* دایره رنگ */}
              <div 
                className="w-32 h-32 rounded-full shadow-lg border-4 border-white group-hover:scale-110 transition-transform duration-500 relative flex items-center justify-center cursor-pointer"
                style={{ backgroundColor: color.hexCode }}
              >
                {/* سایه داخلی برای حجم دادن */}
                <div className="absolute inset-0 rounded-full shadow-[inset_0_4px_10px_rgba(0,0,0,0.2)]" />
                
                {/* آیکون تیک که فقط موقع هاور می‌آید */}
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <Check className="w-10 h-10 text-white drop-shadow-md" strokeWidth={3} />
                </div>
              </div>

              {/* نام رنگ */}
              <div className="px-4 py-2 bg-white/60 backdrop-blur-sm rounded-xl border border-white/50 shadow-sm group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                <span className="font-bold text-sm md:text-base">
                  {color.name}
                </span>
              </div>
            </Link>
          </motion.div>
        ))}

        {/* حالت خاص: اگر رنگی پیدا نشد */}
        {colors.length === 0 && (
          <div className="col-span-full flex flex-col items-center text-gray-500 gap-2">
            <Palette className="w-10 h-10 opacity-50" />
            <p>رنگ‌بندی خاصی برای این گل تعریف نشده است.</p>
            <Link 
              href={`/design/step-7?catId=${catId}&sizeId=${sizeId}&shapeId=${shapeId}&styleId=${styleId}&flowerId=${flowerId}&colorId=0`}
              className="mt-4 px-6 py-2 bg-primary text-white rounded-full hover:bg-pink-600 transition-colors"
            >
              ادامه بدون انتخاب رنگ
            </Link>
          </div>
        )}
      </div>

      {/* دکمه بازگشت */}
      <div className="mt-16">
        <Link 
            href={`/design/step-5?catId=${catId}&sizeId=${sizeId}&shapeId=${shapeId}&styleId=${styleId}`}
            className="text-gray-500 hover:text-nude-800 transition-colors flex items-center gap-2"
        >
            <ArrowRight className="w-4 h-4 rotate-180" />
            بازگشت به انتخاب گل
        </Link>
      </div>
    </div>
  );
}

export default function Step6Page() {
  return (
    <Suspense fallback={<div className="text-center p-10">در حال بارگذاری...</div>}>
      <Step6Content />
    </Suspense>
  );
}
