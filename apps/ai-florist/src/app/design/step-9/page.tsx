"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Loader2, Leaf, Check } from "lucide-react";

interface Filler {
  id: number;
  name: string;
  image: string | null;
  price: number;
}

function Step9Content() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const baseUrlParams = searchParams.toString();

  const [fillers, setFillers] = useState<Filler[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  // دریافت اطلاعات
  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("/api/fillers");
        if (!res.ok) throw new Error("Failed");
        const data = await res.json();
        setFillers(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // مدیریت انتخاب/حذف
  const toggleSelection = (id: number) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      if (selectedIds.length < 3) {
        setSelectedIds([...selectedIds, id]);
      } else {
        alert("حداکثر ۳ مورد می‌توانید انتخاب کنید.");
      }
    }
  };

  const handleNext = () => {
    const idsString = selectedIds.join(",");
    router.push(`/design/step-10?${baseUrlParams}&fillers=${idsString}`);
  };

  const handleSkip = () => {
    router.push(`/design/step-10?${baseUrlParams}&fillers=none`);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="w-12 h-12 animate-spin text-green-600" />
        <span className="text-gray-500">در حال چیدن برگ‌ها...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center w-full max-w-6xl mx-auto pb-24">
      
      {/* هدر */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/60 backdrop-blur-md rounded-full text-sm font-bold text-nude-800 mb-4 border border-white shadow-sm">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
          مرحله ۹ از ۱۱ (اختیاری)
        </div>
        <h1 className="text-3xl md:text-5xl font-bold text-nude-800 mb-4">
          انتخاب تزئینات سبز
        </h1>
        <p className="text-gray-600 text-lg">
          برای طبیعی‌تر شدن طرح، می‌توانید از برگ‌ها و گیاهان پرکننده استفاده کنید.
        </p>
      </motion.div>

      {/* لیست آیتم‌ها */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 w-full px-4">
        {fillers.map((filler, index) => {
          const isSelected = selectedIds.includes(filler.id);
          
          return (
            <motion.div
              key={filler.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => toggleSelection(filler.id)}
              className="cursor-pointer group"
            >
              <div 
                className={`relative flex flex-col aspect-[3/4] rounded-3xl overflow-hidden transition-all duration-300 border-2 shadow-sm ${
                  isSelected 
                    ? "border-green-500 shadow-xl scale-105" 
                    : "border-white hover:border-green-200 hover:shadow-md"
                }`}
              >
                {/* تصویر پس‌زمینه کامل */}
                <div className="absolute inset-0 bg-gray-100">
                  {filler.image ? (
                    <img src={filler.image} alt={filler.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-green-50">
                        <Leaf className={`w-12 h-12 ${isSelected ? "text-green-600" : "text-green-300"}`} />
                    </div>
                  )}
                </div>

                {/* تیک انتخاب (بالا راست) */}
                {isSelected && (
                  <div className="absolute top-3 right-3 z-20 w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center shadow-lg animate-in zoom-in">
                    <Check className="w-5 h-5" />
                  </div>
                )}

                {/* نام و قیمت (شناور در پایین) */}
                <div className="absolute bottom-0 left-0 right-0 z-10 p-4 bg-gradient-to-t from-white via-white/90 to-transparent pt-8 text-center">
                  <h3 className={`font-bold text-lg ${isSelected ? "text-green-700" : "text-gray-800"}`}>
                    {filler.name}
                  </h3>
                  {filler.price > 0 && (
                    <p className="text-xs text-gray-500 mt-1">+{filler.price.toLocaleString()}</p>
                  )}
                </div>
              </div>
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
            disabled={selectedIds.length === 0}
            className={`flex items-center gap-2 px-8 py-3 rounded-xl font-bold text-lg shadow-lg transition-all ${
              selectedIds.length > 0
                ? "bg-green-600 text-white hover:bg-green-700 hover:shadow-green-500/30 transform hover:-translate-y-1"
                : "bg-gray-300 text-gray-500 cursor-not-allowed"
            }`}
          >
            تایید و ادامه
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>

    </div>
  );
}

export default function Step9Page() {
  return (
    <Suspense fallback={<div className="text-center p-10">در حال بارگذاری...</div>}>
      <Step9Content />
    </Suspense>
  );
}