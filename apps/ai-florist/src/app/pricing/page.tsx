"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Check, Star, Zap } from "lucide-react";
import Link from "next/link";

// 1. کامپوننت داخلی که منطق اصلی را دارد
function PricingContent() {
  const [packages, setPackages] = useState<any[]>([]);
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(null);
  
  const searchParams = useSearchParams();
  const status = searchParams.get("status");
  const router = useRouter();

  useEffect(() => {
    fetch("/api/packages")
      .then(res => res.json())
      .then(data => {
        setPackages(data.packages);
        setDescription(data.description);
        setLoading(false);
      });
      
    if (status === 'success') {
        alert("پرداخت موفق! حساب شما شارژ شد.");
        // پاک کردن کوئری از آدرس برای زیبایی
        router.replace('/pricing');
    }
    if (status === 'failed') alert("پرداخت ناموفق بود.");
  }, [status, router]);

  const handleBuy = async (pkgId: number) => {
    setProcessingId(pkgId);
    try {
      const res = await fetch("/api/payment/init", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packageId: pkgId })
      });
      
      const data = await res.json();
      
      if (res.status === 401) {
        alert("برای خرید باید وارد حساب کاربری شوید.");
        window.location.href = "https://golify.shop/?ai_auth=init";
        return;
      }

      if (data.url) {
        window.location.href = data.url;
      } else {
        alert("خطا در ایجاد تراکنش");
      }
    } catch (error) {
      alert("خطا در ارتباط با سرور");
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) return <div className="p-20 text-center flex justify-center"><Loader2 className="animate-spin w-10 h-10 text-primary" /></div>;

  return (
    <div className="min-h-screen bg-[#F0EBE0] py-20 px-4">
      <div className="max-w-6xl mx-auto">
        
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6">تعرفه‌ها و اشتراک‌ها</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            {description}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {packages.map((pkg, index) => {
            const isPopular = index === 1; 
            return (
              <div 
                key={pkg.id} 
                className={`relative bg-white rounded-[2.5rem] p-8 flex flex-col transition-all duration-300 ${isPopular ? 'border-4 border-primary shadow-2xl scale-105 z-10' : 'border border-white/50 shadow-lg hover:-translate-y-2'}`}
              >
                {isPopular && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-primary text-white px-4 py-1 rounded-full text-sm font-bold flex items-center gap-1 shadow-lg">
                    <Star className="w-4 h-4 fill-white" /> محبوب‌ترین
                  </div>
                )}

                <h3 className="text-2xl font-bold text-gray-800 mb-2">{pkg.name}</h3>
                <div className="text-4xl font-bold text-gray-900 mb-6">
                  {pkg.price === 0 ? "رایگان" : pkg.price.toLocaleString()} 
                  {pkg.price > 0 && <span className="text-lg text-gray-500 font-normal mr-2">تومان</span>}
                </div>

                <div className="flex-1 space-y-4 mb-8">
                  <div className="flex items-center gap-3 text-gray-700">
                    <div className="p-1 bg-green-100 rounded-full text-green-600"><Check className="w-4 h-4" /></div>
                    <span className="font-bold">{pkg.credits} تصویر</span>
                  </div>
                  <div className="flex items-center gap-3 text-gray-700">
                    <div className="p-1 bg-blue-100 rounded-full text-blue-600"><Check className="w-4 h-4" /></div>
                    <span>{pkg.durationDays} روز اعتبار</span>
                  </div>
                  <div className="flex items-center gap-3 text-gray-700">
                    <div className="p-1 bg-purple-100 rounded-full text-purple-600"><Check className="w-4 h-4" /></div>
                    <span>کیفیت 8K Ultra HD</span>
                  </div>
                </div>

                <button
                  onClick={() => handleBuy(pkg.id)}
                  disabled={processingId !== null}
                  className={`w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 transition-all ${
                    isPopular 
                      ? 'bg-primary text-white hover:bg-pink-600 shadow-lg shadow-primary/30' 
                      : 'bg-gray-900 text-white hover:bg-gray-800'
                  }`}
                >
                  {processingId === pkg.id ? <Loader2 className="animate-spin" /> : <Zap className="w-5 h-5" />}
                  انتخاب و خرید
                </button>
              </div>
            );
          })}
        </div>

        <div className="text-center mt-12">
            <Link href="/" className="text-gray-500 hover:text-primary transition-colors underline">بازگشت به صفحه اصلی</Link>
        </div>

      </div>
    </div>
  );
}

// 2. کامپوننت اصلی که اکسپورت می‌شود و Suspense دارد
export default function PricingPage() {
  return (
    <Suspense fallback={<div className="p-20 text-center flex justify-center"><Loader2 className="animate-spin w-10 h-10 text-primary" /></div>}>
      <PricingContent />
    </Suspense>
  );
}