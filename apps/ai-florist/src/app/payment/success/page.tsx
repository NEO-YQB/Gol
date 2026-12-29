"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { CheckCircle, Home, Package, Calendar, Loader2 } from "lucide-react";
import Link from "next/link";

function SuccessContent() {
  const searchParams = useSearchParams();
  const tid = searchParams.get("tid");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (tid) {
      fetch(`/api/transaction?tid=${tid}`)
        .then(res => res.json())
        .then(resData => {
            if(!resData.error) setData(resData);
            setLoading(false);
        })
        .catch(() => setLoading(false));
    } else {
        setLoading(false);
    }
  }, [tid]);

  if (loading) return <div className="h-screen flex items-center justify-center bg-[#F0EBE0]"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>;

  if (!data) return (
    <div className="h-screen flex flex-col items-center justify-center bg-[#F0EBE0] text-center p-4">
        <h1 className="text-2xl font-bold text-gray-700">اطلاعات تراکنش یافت نشد</h1>
        <Link href="/" className="mt-4 text-primary underline">بازگشت به خانه</Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F0EBE0] flex items-center justify-center p-4 font-sans">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-xl overflow-hidden border border-white">
        
        {/* هدر سبز رنگ */}
        <div className="bg-green-500 p-8 text-center text-white">
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
            <CheckCircle className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-2xl font-bold">پرداخت موفقیت‌آمیز بود!</h1>
          <p className="opacity-90 mt-2 text-sm">حساب کاربری شما شارژ شد</p>
        </div>

        {/* جزئیات */}
        <div className="p-8 space-y-6">
          
          <div className="text-center">
            <p className="text-gray-500 text-sm mb-1">نام پکیج خریداری شده</p>
            <h2 className="text-xl font-bold text-gray-800">{data.package.name}</h2>
          </div>

          <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 space-y-3">
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center gap-2 text-gray-600">
                <Package className="w-4 h-4" />
                <span>اعتبار افزوده شده:</span>
              </div>
              <span className="font-bold text-green-600">+{data.package.credits} عدد</span>
            </div>
            
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center gap-2 text-gray-600">
                <Calendar className="w-4 h-4" />
                <span>مدت اعتبار:</span>
              </div>
              <span className="font-bold text-gray-800">{data.package.durationDays} روز</span>
            </div>

            <div className="border-t border-dashed border-gray-200 my-2"></div>

            <div className="flex justify-between items-center">
              <span className="text-gray-500">مبلغ پرداخت شده:</span>
              <span className="font-bold text-lg text-gray-800">{data.amount.toLocaleString()} تومان</span>
            </div>
          </div>

          <div className="text-center text-xs text-gray-400 font-mono">
            کد رهگیری: {data.authority}
          </div>

          {/* دکمه‌ها */}
          <div className="flex flex-col gap-3">
            <Link 
              href="/design/step-1" 
              className="w-full py-3 bg-gray-900 text-white rounded-xl font-bold text-center hover:bg-primary transition-colors shadow-lg"
            >
              شروع طراحی با هوش مصنوعی
            </Link>
            
            <Link 
              href="/" 
              className="w-full py-3 bg-white text-gray-500 border border-gray-200 rounded-xl font-bold text-center hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
            >
              <Home className="w-4 h-4" />
              بازگشت به صفحه اصلی
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SuccessContent />
    </Suspense>
  );
}