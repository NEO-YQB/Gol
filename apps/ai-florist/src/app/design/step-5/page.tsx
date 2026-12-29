"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Loader2, Flower, Sprout } from "lucide-react";

interface FlowerType {
  id: number;
  name: string;
  image: string | null;
}

function Step5Content() {
  const searchParams = useSearchParams();
  const catId = searchParams.get("catId");
  const sizeId = searchParams.get("sizeId");
  const shapeId = searchParams.get("shapeId");
  const styleId = searchParams.get("styleId");
  const router = useRouter();
  

  const [flowers, setFlowers] = useState<FlowerType[]>([]);
  const [loading, setLoading] = useState(true);

  // محاسبه لینک بازگشت هوشمند
  const getBackLink = () => {
    // 1. اگر استایل رد شده (styleId=0)
    if (styleId === '0') {
        // 2. چک کن ببین آیا شکل هم رد شده؟ (shapeId=0)
        if (shapeId === '0') {
            return `/design/step-2?catId=${catId}`; // برو مستقیم به سایز
        }
        // اگر شکل بوده ولی استایل نبوده
        return `/design/step-3?catId=${catId}&sizeId=${sizeId}`; // برو به شکل
    }
    // 3. حالت عادی: همه مراحل بوده
    return `/design/step-4?catId=${catId}&sizeId=${sizeId}&shapeId=${shapeId}`;
  };

  useEffect(() => {
    if (!catId || !sizeId || !shapeId || !styleId) {
      router.push("/design/step-1");
      return;
    }

    async function fetchData() {
      try {
        const res = await fetch(`/api/flowers/main?catId=${catId}`);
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
  }, [catId, sizeId, shapeId, styleId, router]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <span className="text-gray-500">در حال چیدن گل‌ها...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center w-full max-w-5xl mx-auto">
      
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/60 backdrop-blur-md rounded-full text-sm font-bold text-nude-800 mb-4 border border-white shadow-sm">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
          مرحله ۵ از ۱۱
        </div>
        <h1 className="text-3xl md:text-5xl font-bold text-nude-800 mb-4">انتخاب گل اصلی</h1>
        <p className="text-gray-600 text-lg">زیبایی کار شما با کدام گل شروع شود؟</p>
      </motion.div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 w-full px-4">
        {flowers.map((flower, index) => (
          <motion.div key={flower.id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}>
            <Link
              href={`/design/step-6?catId=${catId}&sizeId=${sizeId}&shapeId=${shapeId}&styleId=${styleId}&flowerId=${flower.id}`}
              className="group relative flex flex-col aspect-[3/4] bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-primary/20 transition-all duration-500 border border-white/50 hover:-translate-y-2"
            >
              <div className="flex-1 relative bg-gradient-to-b from-gray-50 to-nude-100 overflow-hidden">
                {flower.image ? (
                  <img src={flower.image} alt={flower.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-primary/20 group-hover:text-primary/40 transition-colors">
                    <Flower className="w-16 h-16 mb-2" strokeWidth={1.5} />
                    <Sprout className="w-8 h-8" strokeWidth={1.5} />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[1px]">
                  <span className="bg-white text-nude-800 px-4 py-2 rounded-full font-bold shadow-lg transform scale-90 group-hover:scale-100 transition-transform">انتخاب کنید</span>
                </div>
              </div>
              <div className="p-4 text-center bg-white/80 backdrop-blur-sm border-t border-white/50">
                <h3 className="text-lg font-bold text-nude-800 group-hover:text-primary transition-colors">{flower.name}</h3>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="mt-12">
        <Link 
            href={getBackLink()} // لینک هوشمند
            className="text-gray-500 hover:text-nude-800 transition-colors flex items-center gap-2"
        >
            <ArrowRight className="w-4 h-4 rotate-180" />
            بازگشت به مرحله قبل
        </Link>
      </div>
    </div>
  );
}

export default function Step5Page() {
  return <Suspense fallback={<div>Loading...</div>}><Step5Content /></Suspense>;
}