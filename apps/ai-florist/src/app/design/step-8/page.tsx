"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Loader2, Check, Palette, AlertCircle } from "lucide-react";

// --- کامپوننت داخلی برای انتخاب رنگ یک گل خاص ---
interface Color {
  id: number;
  name: string;
  hexCode: string;
}

const FlowerColorSelector = ({ 
  flowerId, 
  flowerName, 
  flowerImage, 
  onSelect 
}: { 
  flowerId: number, 
  flowerName: string, 
  flowerImage: string | null,
  onSelect: (colorId: number) => void 
}) => {
  const [colors, setColors] = useState<Color[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedColorId, setSelectedColorId] = useState<number | null>(null);

  useEffect(() => {
    async function fetchColors() {
      try {
        const res = await fetch(`/api/flowers/${flowerId}/colors`);
        const data = await res.json();
        setColors(data);
        // اگر فقط یک رنگ داشت، خودکار انتخابش کن
        if (data.length === 1) {
            setSelectedColorId(data[0].id);
            onSelect(data[0].id);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    fetchColors();
  }, [flowerId]);

  const handleSelect = (id: number) => {
    setSelectedColorId(id);
    onSelect(id);
  };

  if (loading) return <div className="p-4 text-center text-sm text-gray-400">در حال لود رنگ‌های {flowerName}...</div>;

  return (
    <div className="bg-white/50 backdrop-blur-md border border-white/60 rounded-3xl p-6 flex flex-col md:flex-row items-center gap-6 shadow-sm hover:shadow-md transition-shadow">
      {/* تصویر گل */}
      <div className="w-24 h-24 rounded-2xl overflow-hidden bg-gray-100 flex-shrink-0">
        {flowerImage ? (
          <img src={flowerImage} alt={flowerName} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300">تصویر ندارد</div>
        )}
      </div>

      <div className="flex-1 w-full">
        <h3 className="text-lg font-bold text-nude-800 mb-4 text-center md:text-right">
          رنگ <span className="text-primary">{flowerName}</span> را انتخاب کنید:
        </h3>
        
        {/* لیست رنگ‌ها */}
        <div className="flex flex-wrap justify-center md:justify-start gap-4">
          {colors.length > 0 ? (
            colors.map((color) => (
              <button
                key={color.id}
                onClick={() => handleSelect(color.id)}
                className={`group relative w-12 h-12 rounded-full border-2 transition-all ${
                  selectedColorId === color.id 
                    ? "border-primary scale-110 shadow-lg" 
                    : "border-white shadow-sm hover:scale-105"
                }`}
                style={{ backgroundColor: color.hexCode }}
                title={color.name}
              >
                {selectedColorId === color.id && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Check className="w-6 h-6 text-white drop-shadow-md" />
                  </div>
                )}
              </button>
            ))
          ) : (
            <div className="text-sm text-gray-500 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              رنگ خاصی موجود نیست (پیش‌فرض)
              {/* انتخاب خودکار رنگ 0 برای گل‌های بدون رنگ */}
              {(() => { if(!selectedColorId) handleSelect(0); return null; })()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// --- کامپوننت اصلی صفحه ---
function Step8Content() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // دریافت پارامترهای قبلی
  const secFlowersParam = searchParams.get("secFlowers"); // "1,3,5"
  const selectedIds = secFlowersParam ? secFlowersParam.split(",").map(Number) : [];

  // state برای نگهداری تمام گل‌های فرعی (برای نمایش نام و عکس)
  const [allSecondaryFlowers, setAllSecondaryFlowers] = useState<any[]>([]);
  // state برای نگهداری انتخاب‌های نهایی کاربر: { flowerId: colorId }
  const [selections, setSelections] = useState<Record<number, number>>({});
  
  const [loading, setLoading] = useState(true);

  // 1. دریافت لیست کل گل‌های فرعی برای پیدا کردن جزئیات انتخاب شده‌ها
  useEffect(() => {
    if (selectedIds.length === 0) {
      // اگر گلی انتخاب نکرده، این مرحله را رد کن
      const params = new URLSearchParams(searchParams.toString());
      params.set("secFlowers", "none");
      router.push(`/design/step-9?${params.toString()}`);
      return;
    }

    async function fetchFlowers() {
      try {
        const res = await fetch("/api/flowers/secondary");
        const data = await res.json();
        setAllSecondaryFlowers(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    fetchFlowers();
  }, []);

  // فیلتر کردن گل‌های انتخاب شده
  const selectedFlowersDetails = allSecondaryFlowers.filter(f => selectedIds.includes(f.id));

  // ذخیره انتخاب رنگ
  const handleColorSelect = (flowerId: number, colorId: number) => {
    setSelections(prev => ({ ...prev, [flowerId]: colorId }));
  };

  // بررسی اینکه آیا همه گل‌ها رنگشان انتخاب شده؟
  const isAllSelected = selectedFlowersDetails.length > 0 && selectedFlowersDetails.every(f => selections[f.id]);

  const handleNext = () => {
    // ساخت رشته نهایی به فرمت: "flowerId-colorId,flowerId-colorId"
    // مثال: "1-2,3-5"
    const resultString = Object.entries(selections)
      .map(([fid, cid]) => `${fid}-${cid}`)
      .join(",");

    const params = new URLSearchParams(searchParams.toString());
    params.set("secColors", resultString);
    
    router.push(`/design/step-9?${params.toString()}`);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <span className="text-gray-500">در حال آماده‌سازی پالت رنگ‌ها...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center w-full max-w-4xl mx-auto pb-24">
      
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/60 backdrop-blur-md rounded-full text-sm font-bold text-nude-800 mb-4 border border-white shadow-sm">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
          مرحله ۸ از ۱۱
        </div>
        <h1 className="text-3xl md:text-5xl font-bold text-nude-800 mb-4">
          رنگ‌بندی گل‌های مکمل
        </h1>
        <p className="text-gray-600 text-lg">
          برای هماهنگی بیشتر، رنگ هر کدام از گل‌های انتخابی را مشخص کنید.
        </p>
      </motion.div>

      {/* لیست کارت‌ها */}
      <div className="w-full space-y-4 px-4">
        {selectedFlowersDetails.map((flower, index) => (
          <motion.div
            key={flower.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <FlowerColorSelector 
              flowerId={flower.id}
              flowerName={flower.name}
              flowerImage={flower.image}
              onSelect={(colorId) => handleColorSelect(flower.id, colorId)}
            />
          </motion.div>
        ))}
      </div>

      {/* دکمه ادامه */}
      <div className="fixed bottom-0 left-0 right-0 p-6 bg-white/80 backdrop-blur-lg border-t border-white shadow-lg z-40 flex justify-center">
        <button
          onClick={handleNext}
          disabled={!isAllSelected}
          className={`flex items-center gap-2 px-10 py-4 rounded-xl font-bold text-lg shadow-lg transition-all ${
            isAllSelected
              ? "bg-primary text-white hover:bg-pink-600 hover:shadow-primary/30 transform hover:-translate-y-1"
              : "bg-gray-300 text-gray-500 cursor-not-allowed"
          }`}
        >
          {isAllSelected ? "تایید و ادامه" : "لطفاً رنگ همه موارد را انتخاب کنید"}
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

export default function Step8Page() {
  return (
    <Suspense fallback={<div className="text-center p-10">در حال بارگذاری...</div>}>
      <Step8Content />
    </Suspense>
  );
}
