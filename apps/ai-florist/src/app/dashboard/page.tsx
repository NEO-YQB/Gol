"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { 
  Loader2, 
  Image as ImageIcon, 
  ShoppingBag, 
  Clock, 
  Coins, 
  ChevronLeft,
  ExternalLink
} from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

export default function UserDashboard() {
  const { data: session, status } = useSession();
  const [history, setHistory] = useState<any[]>([]);
  const [credits, setCredits] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [transferringId, setTransferringId] = useState<string | null>(null);

  useEffect(() => {
    if (status === "authenticated") {
      initDashboard();
    } else if (status === "unauthenticated") {
      window.location.href = "https://golify.shop/?ai_auth=init";
    }
  }, [status]);

  const initDashboard = async () => {
    try {
      const [histRes, credRes] = await Promise.all([
        fetch("/api/user/history"),
        fetch("/api/user/credits")
      ]);
      setHistory(await histRes.json());
      setCredits(await credRes.json());
    } catch (error) {
      toast.error("خطا در بارگذاری اطلاعات");
    } finally {
      setLoading(false);
    }
  };

  // تابع سفارش مجدد (انتقال به ووکامرس)
  const handleReorder = async (orderId: string) => {
    setTransferringId(orderId);
    const toastId = toast.loading("در حال انتقال به سبد خرید...");
    try {
      const res = await fetch("/api/orders/transfer", {
        method: "POST",
        body: JSON.stringify({ orderId }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        toast.error("خطا در انتقال به درگاه", { id: toastId });
      }
    } catch {
      toast.error("خطای شبکه", { id: toastId });
    } finally {
      setTransferringId(null);
    }
  };

  if (loading || status === "loading") {
    return <div className="h-screen flex items-center justify-center bg-[#F0EBE0]"><Loader2 className="animate-spin text-primary w-10 h-10" /></div>;
  }

  return (
    <div className="min-h-screen bg-[#F0EBE0] pb-20 font-sans" dir="rtl">
      {/* هدر ساده داشبورد */}
      <div className="bg-white/60 backdrop-blur-md border-b border-white sticky top-0 z-10 p-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
            <Link href="/" className="font-bold text-xl text-gray-800 flex items-center gap-2">
                <ChevronLeft className="rotate-180" /> داشبورد کاربری
            </Link>
            <div className="flex items-center gap-3">
                <div className="bg-yellow-100 text-yellow-700 px-4 py-1.5 rounded-full text-sm font-bold border border-yellow-200 flex items-center gap-2">
                    <Coins className="w-4 h-4" />
                    {credits?.credits} اعتبار باقی‌مانده
                </div>
                <Link href="/pricing" className="bg-primary text-white px-4 py-1.5 rounded-full text-sm font-bold">شارژ حساب</Link>
            </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-6 mt-8">
        
        <h2 className="text-2xl font-bold text-gray-800 mb-8 flex items-center gap-2">
            <ImageIcon className="text-primary" /> طرح‌های ساخته شده توسط شما
        </h2>

        {history.length === 0 ? (
          <div className="bg-white rounded-3xl p-20 text-center border border-white shadow-sm">
            <ImageIcon className="w-16 h-16 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">شما هنوز هیچ طرحی با هوش مصنوعی نساخته‌اید.</p>
            <Link href="/design/step-1" className="mt-6 inline-block bg-gray-900 text-white px-8 py-3 rounded-2xl font-bold">شروع اولین طراحی</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {history.map((order) => {
  // محاسبه زمان انقضا (۴۸ ساعت بعد از ساخت)
  const createdAt = new Date(order.createdAt).getTime();
  const expiresAt = createdAt + (48 * 60 * 60 * 1000); // ۴۸ ساعت به میلی‌ثانیه
  const now = new Date().getTime();
  const timeLeft = expiresAt - now;
  const isExpired = timeLeft <= 0;

  // محاسبه ساعت و دقیقه باقی‌مانده
  const hoursLeft = Math.floor(timeLeft / (1000 * 60 * 60));
  const minsLeft = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));

  return (
    <div key={order.id} className={`bg-white rounded-[2.5rem] overflow-hidden shadow-lg border border-white group transition-all ${isExpired ? 'opacity-60 grayscale' : 'hover:shadow-2xl'}`}>
      
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        <img 
          src={order.generatedImage} 
          alt="AI Flower" 
          className="w-full h-full object-cover" 
        />
        
        {/* نشانگر وضعیت انقضا */}
        <div className={`absolute top-4 right-4 backdrop-blur-md text-white text-[10px] px-3 py-1 rounded-full flex items-center gap-1 ${isExpired ? 'bg-red-500' : 'bg-green-600/80'}`}>
          {isExpired ? (
            "منقضی شده"
          ) : (
             <>⏳ {hoursLeft} ساعت و {minsLeft} دقیقه مانده</>
          )}
        </div>
      </div>

      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
            <div>
                <h3 className="font-bold text-gray-800">طرح اختصاصی</h3>
                <p className="text-[10px] text-gray-400">{new Date(order.createdAt).toLocaleDateString('fa-IR')}</p>
            </div>
            {isExpired && <span className="text-[10px] text-red-500 font-bold">غیرقابل سفارش</span>}
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-50">
          <button 
            onClick={() => handleReorder(order.id)}
            disabled={isExpired || transferringId === order.id}
            className={`flex-1 py-3 rounded-2xl transition-all flex items-center justify-center gap-2 shadow-md ${
                isExpired 
                ? "bg-gray-200 text-gray-400 cursor-not-allowed" 
                : "bg-gray-900 text-white hover:bg-primary"
            }`}
          >
            {transferringId === order.id ? <Loader2 className="animate-spin w-5 h-5" /> : <ShoppingBag className="w-5 h-5" />}
            <span className="text-sm font-bold">{isExpired ? "منقضی شده" : "سفارش و پرداخت"}</span>
          </button>
        </div>
      </div>
    </div>
  );
})}
          </div>
        )}
      </div>
    </div>
  );
}