"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, Loader2, Package, Flower } from "lucide-react";

// تعریف نوع داده‌های دریافتی
interface Category {
  id: number;
  name: string;
  image: string | null;
  slug: string;
}

export default function Step1Page() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // دریافت اطلاعات از API هنگام لود شدن صفحه
  useEffect(() => {
    async function fetchCategories() {
      try {
        const res = await fetch("/api/categories");
        if (!res.ok) throw new Error("Failed to fetch");
        const data = await res.json();
        setCategories(data);
      } catch (error) {
        console.error("Error loading categories:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchCategories();
  }, []);

  return (
    <div className="flex flex-col items-center w-full max-w-6xl mx-auto">
      
      {/* هدر مرحله */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/60 backdrop-blur-md rounded-full text-sm font-bold text-nude-800 mb-4 border border-white shadow-sm">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
          مرحله ۱ از ۱۱
        </div>
        <h1 className="text-3xl md:text-5xl font-bold text-nude-800 mb-4">
          انتخاب نوع محصول
        </h1>
        <p className="text-gray-600 text-lg max-w-2xl mx-auto leading-relaxed">
          برای شروع طراحی هوشمند، لطفاً مشخص کنید قصد دارید چه نوع گل‌آرایی یا هدیه‌ای بسازید.
        </p>
      </motion.div>

      {/* نمایش لیست یا لودینگ */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="w-12 h-12 animate-spin text-primary" />
          <span className="text-gray-500 font-medium">در حال دریافت لیست محصولات...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full px-4">
          {categories.map((cat, index) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Link
                href={`/design/step-2?catId=${cat.id}`}
                className="group relative flex flex-col h-full bg-white/40 backdrop-blur-md border border-white/60 rounded-[2rem] overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500 hover:-translate-y-2"
              >
                {/* تصویر یا آیکون */}
                <div className="relative aspect-[4/3] overflow-hidden bg-white/50">
                  <div className="absolute inset-0 bg-gradient-to-t from-nude-200/50 to-transparent z-10" />
                  
                  {cat.image ? (
                    <img 
                      src={cat.image} 
                      alt={cat.name} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                      <Flower className="w-24 h-24 text-primary/20" strokeWidth={1} />
                    </div>
                  )}

                  {/* دکمه مخفی که هنگام هاور ظاهر می‌شود */}
                  <div className="absolute inset-0 z-20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/5 backdrop-blur-[2px]">
                    <span className="px-6 py-2 bg-white text-nude-800 rounded-full font-bold shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                      انتخاب کنید
                    </span>
                  </div>
                </div>

                {/* عنوان و توضیحات پایین کارت */}
                <div className="p-6 flex justify-between items-center bg-white/60 border-t border-white/50">
                  <div className="flex flex-col">
                    <h3 className="text-xl font-bold text-nude-800 group-hover:text-primary transition-colors duration-300">
                      {cat.name}
                    </h3>
                    <span className="text-xs text-gray-500 mt-1">شامل تنظیمات اختصاصی</span>
                  </div>
                  
                  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-md text-gray-400 group-hover:bg-primary group-hover:text-white transition-all duration-300">
                    <ArrowLeft className="w-5 h-5 transform group-hover:-translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
