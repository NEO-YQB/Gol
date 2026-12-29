"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Loader2, Flower, Check } from "lucide-react";
import Link from "next/link";

interface FlowerType {
  id: number;
  name: string;
  image: string | null;
}

function Step7Content() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  // *** اضافه کردن دریافت catId ***
  const catId = searchParams.get("catId"); 
  const baseUrlParams = searchParams.toString();

  const [flowers, setFlowers] = useState<FlowerType[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  // دریافت اطلاعات
  useEffect(() => {
    // اگر catId نبود، برگرد به اول (محض اطمینان)
    if (!catId) {
       router.push("/design/step-1");
    }

    async function fetchData() {
      try {
        // ارسال catId برای فیلتر کردن
        const res = await fetch(`/api/flowers/secondary?catId=${catId}`);
        if (!res.ok) throw new Error("Failed");
        const data = await res.json();
        setFlowers(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [catId]);

  // مدیریت انتخاب/حذف گل‌ها
  const toggleSelection = (id: number) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      if (selectedIds.length < 5) {
        setSelectedIds([...selectedIds, id]);
      } else {
        alert("حداکثر می‌توانید ۵ گل فرعی انتخاب کنید.");
      }
    }
  };

  const handleNext = () => {
    const idsString = selectedIds.join(",");
    router.push(`/design/step-8?${baseUrlParams}&secFlowers=${idsString}`);
  };

  const handleSkip = () => {
    router.push(`/design/step-9?${baseUrlParams}&secFlowers=none`);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <span className="text-gray-500">در حال چیدن گل‌های ترکیبی...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center w-full max-w-6xl mx-auto pb-20">
      
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/60 backdrop-blur-md rounded-full text-sm font-bold text-nude-800 mb-4 border border-white shadow-sm">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
          مرحله ۷ از ۱۱ (اختیاری)
        </div>
        <h1 className="text-3xl md:text-5xl font-bold text-nude-800 mb-4">
          افزودن گل‌های مکمل
        </h1>
        <p className="text-gray-600 text-lg">
          برای جذابیت بیشتر، می‌توانید ۱ تا ۵ نوع گل دیگر به ترکیب اضافه کنید.
        </p>
      </motion.div>

      <div className="sticky top-24 z-30 mb-8 bg-white/80 backdrop-blur-md px-6 py-2 rounded-full shadow-sm border border-primary/20 text-primary font-bold">
        {selectedIds.length === 0 
          ? "هنوز گلی انتخاب نکرده‌اید" 
          : `${selectedIds.length} گل انتخاب شده (حداکثر ۵)`}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 w-full px-4">
        {flowers.map((flower, index) => {
          const isSelected = selectedIds.includes(flower.id);
          
          return (
            <motion.div
              key={flower.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => toggleSelection(flower.id)}
              className="cursor-pointer"
            >
              <div 
                className={`group relative flex flex-col aspect-square rounded-3xl overflow-hidden transition-all duration-300 border-2 ${
                  isSelected 
                    ? "border-primary shadow-xl scale-105" 
                    : "border-transparent bg-white shadow-sm hover:shadow-md hover:border-gray-200"
                }`}
              >
                <div className="flex-1 relative bg-gray-50 p-4 flex items-center justify-center">
                  {flower.image ? (
                    <img src={flower.image} alt={flower.name} className="w-full h-full object-cover" />
                  ) : (
                    <Flower className={`w-12 h-12 ${isSelected ? "text-primary" : "text-gray-300"}`} />
                  )}

                  {isSelected && (
                    <div className="absolute top-3 right-3 w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center shadow-lg animate-in zoom-in">
                      <Check className="w-5 h-5" />
                    </div>
                  )}
                </div>

                <div className={`p-3 text-center text-sm font-bold transition-colors ${isSelected ? "bg-primary text-white" : "bg-white text-gray-700"}`}>
                  {flower.name}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-6 bg-white/80 backdrop-blur-lg border-t border-white shadow-[0_-10px_40px_rgba(0,0,0,0.05)] z-40">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          
          <button
            onClick={handleSkip}
            className="text-gray-500 hover:text-nude-800 font-medium px-6 py-3 rounded-xl hover:bg-gray-100 transition-colors"
          >
            نمی‌خواهم، رد کردن
          </button>

          <button
            onClick={handleNext}
            disabled={selectedIds.length === 0}
            className={`flex items-center gap-2 px-8 py-3 rounded-xl font-bold text-lg shadow-lg transition-all ${
              selectedIds.length > 0
                ? "bg-primary text-white hover:bg-pink-600 hover:shadow-primary/30 transform hover:-translate-y-1"
                : "bg-gray-300 text-gray-500 cursor-not-allowed"
            }`}
          >
            ادامه و انتخاب رنگ‌ها
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>

    </div>
  );
}

export default function Step7Page() {
  return (
    <Suspense fallback={<div className="text-center p-10">در حال بارگذاری...</div>}>
      <Step7Content />
    </Suspense>
  );
}