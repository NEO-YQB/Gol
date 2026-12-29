"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Loader2, Gift, Check, Palette } from "lucide-react";

// تعریف تایپ‌ها
interface AccessoryColor {
  id: number;
  name: string;
  hexCode: string;
}

interface Accessory {
  id: number;
  name: string;
  colors: AccessoryColor[];
}

function Step10Content() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const baseUrlParams = searchParams.toString();

  const [accessories, setAccessories] = useState<Accessory[]>([]);
  const [loading, setLoading] = useState(true);

  // انتخاب‌ها
  const [selectedAccId, setSelectedAccId] = useState<number | null>(null);
  const [selectedColorId, setSelectedColorId] = useState<number | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("/api/accessories");
        if (!res.ok) throw new Error("Failed");
        const data = await res.json();
        setAccessories(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // هندل کردن انتخاب وسیله
  const handleAccessoryClick = (id: number) => {
    if (selectedAccId === id) {
      // اگر دوباره کلیک کرد، از انتخاب دربیار
      setSelectedAccId(null);
      setSelectedColorId(null);
    } else {
      setSelectedAccId(id);
      setSelectedColorId(null); // رنگ قبلی را ریست کن
    }
  };

  const handleNext = () => {
    if (selectedAccId && selectedColorId) {
      router.push(`/design/step-11?${baseUrlParams}&accId=${selectedAccId}&accColorId=${selectedColorId}`);
    }
  };

  const handleSkip = () => {
    router.push(`/design/step-11?${baseUrlParams}&accId=none&accColorId=none`);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <span className="text-gray-500">در حال چیدن لوازم تزئینی...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center w-full max-w-5xl mx-auto pb-24">
      
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/60 backdrop-blur-md rounded-full text-sm font-bold text-nude-800 mb-4 border border-white shadow-sm">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
          مرحله ۱۰ از ۱۱
        </div>
        <h1 className="text-3xl md:text-5xl font-bold text-nude-800 mb-4">
          تزئینات نهایی
        </h1>
        <p className="text-gray-600 text-lg">
          با افزودن یک روبان یا کاغذ کادو، زیبایی هدیه خود را دوچندان کنید.
        </p>
      </motion.div>

      {/* لیست لوازم جانبی */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full px-4">
        {accessories.map((acc, index) => {
          const isSelected = selectedAccId === acc.id;
          
          return (
            <motion.div
              key={acc.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ 
                opacity: 1, 
                scale: 1,
                borderColor: isSelected ? "var(--primary)" : "transparent"
              }}
              transition={{ delay: index * 0.1 }}
              className={`group relative flex flex-col bg-white/60 backdrop-blur-md border-2 rounded-[2rem] overflow-hidden transition-all duration-300 ${
                isSelected ? "border-primary shadow-xl ring-4 ring-primary/10" : "border-white hover:border-primary/30 shadow-sm"
              }`}
            >
              {/* بخش بالای کارت: نام و آیکون */}
              <div 
                onClick={() => handleAccessoryClick(acc.id)}
                className="p-6 flex flex-col items-center cursor-pointer"
              >
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transition-colors duration-300 ${isSelected ? "bg-primary text-white" : "bg-white text-nude-800 shadow-inner"}`}>
                  <Gift className="w-8 h-8" strokeWidth={1.5} />
                </div>
                <h3 className="text-xl font-bold text-nude-800">{acc.name}</h3>
                <span className="text-sm text-gray-500 mt-1">
                  {isSelected ? "برای تغییر کلیک کنید" : "برای انتخاب کلیک کنید"}
                </span>
              </div>

              {/* بخش پایین کارت: انتخاب رنگ (فقط وقتی انتخاب شده باشد باز می‌شود) */}
              <AnimatePresence>
                {isSelected && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="bg-white/80 border-t border-white overflow-hidden"
                  >
                    <div className="p-6">
                      <p className="text-sm text-gray-500 mb-3 text-center">رنگ مورد نظر را انتخاب کنید:</p>
                      <div className="flex flex-wrap justify-center gap-3">
                        {acc.colors.length > 0 ? (
                          acc.colors.map((color) => (
                            <button
                              key={color.id}
                              onClick={() => setSelectedColorId(color.id)}
                              className={`w-10 h-10 rounded-full border-2 transition-all relative shadow-sm ${
                                selectedColorId === color.id ? "border-primary scale-110 shadow-lg" : "border-white hover:scale-110"
                              }`}
                              style={{ backgroundColor: color.hexCode }}
                              title={color.name}
                            >
                              {selectedColorId === color.id && (
                                <div className="absolute inset-0 flex items-center justify-center">
                                  <Check className="w-5 h-5 text-white drop-shadow-md" />
                                </div>
                              )}
                            </button>
                          ))
                        ) : (
                          <span className="text-xs text-gray-400">رنگ‌بندی ندارد (پیش‌فرض)</span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {/* فوتر دکمه‌ها */}
      <div className="fixed bottom-0 left-0 right-0 p-6 bg-white/80 backdrop-blur-lg border-t border-white shadow-lg z-40">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          
          <button
            onClick={handleSkip}
            className="text-gray-500 hover:text-nude-800 font-medium px-6 py-3 rounded-xl hover:bg-gray-100 transition-colors"
          >
            بدون تزئینات
          </button>

          <button
            onClick={handleNext}
            // دکمه فقط زمانی فعال است که: یا چیزی انتخاب نشده باشد (که دکمه بالا کار میکند) یا هم وسیله و هم رنگ انتخاب شده باشند
            disabled={!!selectedAccId && !selectedColorId && accessories.find(a => a.id === selectedAccId)?.colors.length !== 0}
            className={`flex items-center gap-2 px-8 py-3 rounded-xl font-bold text-lg shadow-lg transition-all ${
              (selectedAccId && selectedColorId)
                ? "bg-primary text-white hover:bg-pink-600 hover:shadow-primary/30 transform hover:-translate-y-1"
                : "bg-gray-300 text-gray-500 cursor-not-allowed"
            }`}
          >
            تایید نهایی و مشاهده
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Step10Page() {
  return (
    <Suspense fallback={<div className="text-center p-10">در حال بارگذاری...</div>}>
      <Step10Content />
    </Suspense>
  );
}
