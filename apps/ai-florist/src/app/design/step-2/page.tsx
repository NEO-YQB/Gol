"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Loader2, Ruler, Flower2 } from "lucide-react";

// تعریف تایپ‌ها
interface Size {
  id: number;
  name: string;
  flowerCount: number;
  promptPart: string;
}

interface CategoryDetail {
  id: number;
  name: string;
  sizes: Size[];
}

function Step2Content() {
  const searchParams = useSearchParams();
  const catId = searchParams.get("catId"); // گرفتن آیدی مرحله قبل
  const router = useRouter();

  const [category, setCategory] = useState<CategoryDetail | null>(null);
  const [loading, setLoading] = useState(true);

  // دریافت اطلاعات سایزها بر اساس دسته‌بندی انتخاب شده
  useEffect(() => {
    if (!catId) {
      router.push("/design/step-1"); // اگر آیدی نبود، برگرد به مرحله اول
      return;
    }

    async function fetchData() {
      try {
        const res = await fetch(`/api/categories/${catId}`);
        if (!res.ok) throw new Error("Failed");
        const data = await res.json();
        setCategory(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [catId, router]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <span className="text-gray-500">در حال بررسی سایزهای موجود...</span>
      </div>
    );
  }

  if (!category) return null;

  return (
    <div className="flex flex-col items-center w-full max-w-5xl mx-auto">
      
      {/* هدر */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/60 backdrop-blur-md rounded-full text-sm font-bold text-nude-800 mb-4 border border-white shadow-sm">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
          مرحله ۲ از ۱۱
        </div>
        <h1 className="text-3xl md:text-5xl font-bold text-nude-800 mb-4">
          انتخاب سایز {category.name}
        </h1>
        <p className="text-gray-600 text-lg">
          ابعاد مورد نظر خود را انتخاب کنید. این انتخاب تعداد گل‌ها را مشخص می‌کند.
        </p>
      </motion.div>

      {/* لیست سایزها */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full px-4">
        {category.sizes.map((size, index) => (
          <motion.div
            key={size.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.15 }}
          >
            <Link
              // ارسال همزمان catId و sizeId به مرحله بعد
              href={`/design/step-3?catId=${catId}&sizeId=${size.id}`}
              className="group relative flex flex-col items-center p-8 bg-white/40 backdrop-blur-md border border-white/60 rounded-[2.5rem] shadow-sm hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500 hover:-translate-y-2 text-center h-full"
            >
              {/* آیکون سایز */}
              <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center mb-6 shadow-inner group-hover:scale-110 transition-transform duration-500">
                {index === 0 ? (
                  <Flower2 className="w-8 h-8 text-primary/60" />
                ) : index === 1 ? (
                  <div className="flex"><Flower2 className="w-6 h-6 text-primary/70" /><Flower2 className="w-6 h-6 text-primary/70 -ml-2" /></div>
                ) : (
                  <div className="flex"><Flower2 className="w-5 h-5 text-primary" /><Flower2 className="w-8 h-8 text-primary -ml-2 -mt-2" /><Flower2 className="w-5 h-5 text-primary -ml-2" /></div>
                )}
              </div>

              <h3 className="text-2xl font-bold text-nude-800 mb-2 group-hover:text-primary transition-colors">
                {size.name}
              </h3>

              <div className="flex items-center gap-2 text-gray-500 bg-white/50 px-4 py-1 rounded-full text-sm mb-6 border border-white/50">
                <Flower2 className="w-4 h-4" />
                <span>ظرفیت: حدود {size.flowerCount} شاخه</span>
              </div>

              <div className="mt-auto w-full">
                <div className="w-full py-3 rounded-xl bg-white text-nude-800 font-bold shadow-sm group-hover:bg-primary group-hover:text-white transition-all duration-300 flex items-center justify-center gap-2">
                  انتخاب
                  <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* دکمه بازگشت */}
      <div className="mt-12">
        <Link 
            href="/design/step-1"
            className="text-gray-500 hover:text-nude-800 transition-colors flex items-center gap-2"
        >
            <ArrowRight className="w-4 h-4 rotate-180" />
            بازگشت به مرحله قبل
        </Link>
      </div>
    </div>
  );
}

// برای جلوگیری از ارور بیلد در استفاده از useSearchParams
export default function Step2Page() {
  return (
    <Suspense fallback={<div className="text-center p-10">در حال بارگذاری...</div>}>
      <Step2Content />
    </Suspense>
  );
}
