"use client";

import { useEffect, useState } from "react";
import { 
  Users, 
  Banknote, 
  Image as ImageIcon, 
  Flower2, 
  Loader2,
  ArrowLeft
} from "lucide-react";
import Link from "next/link";

interface DashboardData {
  userCount: number;
  orderCount: number;
  flowerCount: number;
  totalRevenue: number;
  recentOrders: any[];
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/dashboard")
      .then(res => res.json())
      .then(json => {
        if (!json.error) setData(json);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-20 flex justify-center"><Loader2 className="animate-spin w-10 h-10 text-primary" /></div>;

  return (
    <div className="max-w-6xl mx-auto pb-20">
      
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">داشبورد مدیریت</h1>
        <p className="text-gray-500 mt-2">آمار و وضعیت کلی سیستم هوش مصنوعی گل‌آرایی</p>
      </div>

      {/* کارت‌های آمار */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4 group hover:shadow-md transition-shadow">
          <div className="w-14 h-14 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
            <Banknote className="w-7 h-7" />
          </div>
          <div>
            <p className="text-gray-500 text-sm font-bold mb-1">درآمد کل</p>
            <h3 className="text-2xl font-bold text-gray-800">
              {data?.totalRevenue.toLocaleString()} <span className="text-xs font-normal text-gray-400">تومان</span>
            </h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4 group hover:shadow-md transition-shadow">
          <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
            <Users className="w-7 h-7" />
          </div>
          <div>
            <p className="text-gray-500 text-sm font-bold mb-1">کاربران ثبت‌نامی</p>
            <h3 className="text-2xl font-bold text-gray-800">{data?.userCount} <span className="text-xs font-normal text-gray-400">نفر</span></h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4 group hover:shadow-md transition-shadow">
          <div className="w-14 h-14 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
            <ImageIcon className="w-7 h-7" />
          </div>
          <div>
            <p className="text-gray-500 text-sm font-bold mb-1">تصاویر تولید شده</p>
            <h3 className="text-2xl font-bold text-gray-800">{data?.orderCount} <span className="text-xs font-normal text-gray-400">طرح</span></h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4 group hover:shadow-md transition-shadow">
          <div className="w-14 h-14 bg-pink-50 text-pink-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
            <Flower2 className="w-7 h-7" />
          </div>
          <div>
            <p className="text-gray-500 text-sm font-bold mb-1">گل‌های سیستم</p>
            <h3 className="text-2xl font-bold text-gray-800">{data?.flowerCount} <span className="text-xs font-normal text-gray-400">مورد</span></h3>
          </div>
        </div>

      </div>

      {/* بخش طراحی‌های اخیر */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-800">آخرین طراحی‌های کاربران</h2>
            <Link href="/admin/orders" className="text-sm text-primary font-bold flex items-center gap-1 hover:underline">
                مشاهده همه <ArrowLeft className="w-4 h-4" />
            </Link>
        </div>
        
        <div className="p-6">
            {data?.recentOrders.length === 0 ? (
                <div className="text-center text-gray-400 py-10">هنوز طراحی انجام نشده است.</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    {data?.recentOrders.map((order) => (
                        <div key={order.id} className="bg-gray-50 rounded-2xl p-3 border border-gray-100">
                            <div className="aspect-square rounded-xl overflow-hidden bg-gray-200 mb-3 relative">
                                {order.generatedImage ? (
                                    <img src={order.generatedImage} className="w-full h-full object-cover" alt="طرح" />
                                ) : (
                                    <ImageIcon className="w-8 h-8 text-gray-400 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                                )}
                            </div>
                            <div className="text-sm font-bold text-gray-800 truncate">{order.user?.name || "ناشناس"}</div>
                            <div className="text-xs text-gray-500 mt-1">{new Date(order.createdAt).toLocaleDateString('fa-IR')}</div>
                        </div>
                    ))}
                </div>
            )}
        </div>
      </div>

    </div>
  );
}