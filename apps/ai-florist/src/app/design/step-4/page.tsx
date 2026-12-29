"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Loader2, Check } from "lucide-react";

interface ContainerStyle {
  id: number;
  name: string;
  colorCode: string | null;
  image: string | null;
  priceModifier: number;
}

function Step4Content() {
  const searchParams = useSearchParams();
  const catId = searchParams.get("catId");
  const sizeId = searchParams.get("sizeId");
  const shapeId = searchParams.get("shapeId");
  const router = useRouter();

  const [styles, setStyles] = useState<ContainerStyle[]>([]);
  const [loading, setLoading] = useState(true);

  // محاسبه لینک بازگشت هوشمند
  const getBackLink = () => {
    // اگر shapeId صفر است، یعنی مرحله ۳ رد شده -> برو مرحله ۲
    if (shapeId === '0') {
        return `/design/step-2?catId=${catId}`;
    }
    // در غیر این صورت -> برو مرحله ۳
    return `/design/step-3?catId=${catId}&sizeId=${sizeId}`;
  };

  useEffect(() => {
    if (!catId || !sizeId || !shapeId) {
      router.push("/design/step-1");
      return;
    }

    async function fetchData() {
      try {
        const res = await fetch(`/api/container-styles?shapeId=${shapeId}`);
        if (!res.ok) throw new Error("Failed");
        const data = await res.json();
        
        if (data.length === 0) {
            router.replace(`/design/step-5?catId=${catId}&sizeId=${sizeId}&shapeId=${shapeId}&styleId=0`);
            return;
        }

        setStyles(data);
        setLoading(false);
      } catch (error) {
        console.error(error);
        setLoading(false);
      }
    }
    fetchData();
  }, [catId, sizeId, shapeId, router]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <span className="text-gray-500">در حال جستجوی رنگ‌ها و طرح‌های موجود...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center w-full max-w-4xl mx-auto">
      
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/60 backdrop-blur-md rounded-full text-sm font-bold text-nude-800 mb-4 border border-white shadow-sm">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
          مرحله ۴ از ۱۱
        </div>
        <h1 className="text-3xl md:text-5xl font-bold text-nude-800 mb-4">انتخاب رنگ و جنس بدنه</h1>
        <p className="text-gray-600 text-lg">برای این شکل خاص، چه رنگ و جنسی را می‌پسندید؟</p>
      </motion.div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 w-full px-4">
        {styles.map((style, index) => (
          <motion.div key={style.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: index * 0.1 }}>
            <Link
              href={`/design/step-5?catId=${catId}&sizeId=${sizeId}&shapeId=${shapeId}&styleId=${style.id}`}
              className="group relative flex flex-col items-center p-6 bg-white/50 backdrop-blur-md border border-white/60 rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              <div className="w-24 h-24 rounded-full shadow-inner mb-4 border-4 border-white group-hover:scale-110 transition-transform duration-500 relative overflow-hidden">
                {style.image ? (
                    <img src={style.image} alt={style.name} className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full" style={{ backgroundColor: style.colorCode || '#ddd' }} />
                )}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20">
                  <Check className="w-8 h-8 text-white drop-shadow-md" />
                </div>
              </div>
              <h3 className="text-lg font-bold text-nude-800 text-center group-hover:text-primary transition-colors">{style.name}</h3>
              {style.priceModifier > 0 && (
                <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded mt-1">+{style.priceModifier.toLocaleString()}</span>
              )}
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="mt-12">
        <Link 
            href={getBackLink()} // استفاده از تابع هوشمند
            className="text-gray-500 hover:text-nude-800 transition-colors flex items-center gap-2"
        >
            <ArrowRight className="w-4 h-4 rotate-180" />
            بازگشت به مرحله قبل
        </Link>
      </div>
    </div>
  );
}

export default function Step4Page() {
  return <Suspense fallback={<div>Loading...</div>}><Step4Content /></Suspense>;
}