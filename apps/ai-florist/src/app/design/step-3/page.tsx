"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Loader2, Shapes, Heart, Circle, Square } from "lucide-react";

interface Shape {
  id: number;
  name: string;
  image: string | null;
}

interface SizeDetail {
  id: number;
  name: string;
  shapes: Shape[];
}

function Step3Content() {
  const searchParams = useSearchParams();
  const catId = searchParams.get("catId");
  const sizeId = searchParams.get("sizeId");
  const router = useRouter();

  const [sizeData, setSizeData] = useState<SizeDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!catId || !sizeId) {
      router.push("/design/step-1");
      return;
    }

    async function fetchData() {
      try {
        const res = await fetch(`/api/sizes/${sizeId}`);
        if (!res.ok) throw new Error("Failed");
        const data = await res.json();
        
        // *** لاجیک هوشمند: اگر شکلی وجود نداشت، پرش کن ***
        if (data.shapes && data.shapes.length === 0) {
            console.log("No shapes found, skipping step...");
            // مقدار shapeId=0 یعنی "بدون شکل"
            router.replace(`/design/step-4?catId=${catId}&sizeId=${sizeId}&shapeId=0`);
            return;
        }

        setSizeData(data);
        setLoading(false);
      } catch (error) {
        console.error(error);
        setLoading(false);
      }
    }
    fetchData();
  }, [catId, sizeId, router]);

  const getShapeIcon = (name: string) => {
    if (name.includes("قلب")) return <Heart className="w-12 h-12 text-primary" fill="currentColor" fillOpacity={0.2} />;
    if (name.includes("دایره")) return <Circle className="w-12 h-12 text-primary" />;
    if (name.includes("مربع")) return <Square className="w-12 h-12 text-primary" />;
    return <Shapes className="w-12 h-12 text-primary" />;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <span className="text-gray-500">در حال بررسی شکل‌های موجود...</span>
      </div>
    );
  }

  if (!sizeData) return null;

  return (
    <div className="flex flex-col items-center w-full max-w-5xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/60 backdrop-blur-md rounded-full text-sm font-bold text-nude-800 mb-4 border border-white shadow-sm">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
          مرحله ۳ از ۱۱
        </div>
        <h1 className="text-3xl md:text-5xl font-bold text-nude-800 mb-4">انتخاب شکل ظاهری</h1>
        <p className="text-gray-600 text-lg">برای سایز <strong>{sizeData.name}</strong>، کدام فرم هندسی را می‌پسندید؟</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full px-4">
        {sizeData.shapes.map((shape, index) => (
          <motion.div key={shape.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: index * 0.15 }}>
            <Link
              href={`/design/step-4?catId=${catId}&sizeId=${sizeId}&shapeId=${shape.id}`}
              className="group relative flex flex-col items-center p-8 bg-white/40 backdrop-blur-md border border-white/60 rounded-[3rem] shadow-sm hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500 hover:-translate-y-2 text-center h-full aspect-square justify-center"
            >
              <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center mb-6 shadow-md group-hover:scale-110 transition-transform duration-500">
                {getShapeIcon(shape.name)}
              </div>
              <h3 className="text-2xl font-bold text-nude-800 mb-2 group-hover:text-primary transition-colors">{shape.name}</h3>
              <div className="absolute bottom-8 w-12 h-12 rounded-full bg-white text-primary flex items-center justify-center shadow-md group-hover:bg-primary group-hover:text-white transition-all duration-300">
                <ArrowRight className="w-5 h-5" />
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

       <div className="mt-12">
        <Link href={`/design/step-2?catId=${catId}`} className="text-gray-500 hover:text-nude-800 transition-colors flex items-center gap-2">
            <ArrowRight className="w-4 h-4 rotate-180" /> بازگشت به انتخاب سایز
        </Link>
      </div>
    </div>
  );
}

export default function Step3Page() {
  return <Suspense fallback={<div>Loading...</div>}><Step3Content /></Suspense>;
}