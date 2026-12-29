"use client";

import { useEffect, useState } from "react";
import { Loader2, Image as ImageIcon, Search, Clock, CheckCircle } from "lucide-react";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/orders")
      .then(res => res.json())
      .then(data => {
        setOrders(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-20 flex justify-center"><Loader2 className="animate-spin w-10 h-10 text-primary" /></div>;

  return (
    <div className="max-w-6xl mx-auto pb-20">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">تاریخچه طراحی‌ها و سفارشات</h1>
        <p className="text-gray-500 mt-2">مشاهده تصاویری که توسط کاربران با هوش مصنوعی ساخته شده‌اند.</p>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-gray-50 text-gray-500 text-sm font-medium">
              <tr>
                <th className="p-6">تصویر خروجی</th>
                <th className="p-6">کاربر</th>
                <th className="p-6">وضعیت / تاریخ</th>
                <th className="p-6 max-w-xs">پرامپت نهایی (AI)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                  
                  {/* تصویر */}
                  <td className="p-4 align-top w-32">
                    <div className="w-24 h-24 rounded-2xl bg-gray-100 overflow-hidden border border-gray-200 shadow-sm">
                      {order.generatedImage ? (
                        <a href={order.generatedImage} target="_blank" rel="noreferrer">
                           <img src={order.generatedImage} alt="AI Generated" className="w-full h-full object-cover hover:scale-110 transition-transform cursor-pointer" />
                        </a>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-gray-300">
                          <ImageIcon className="w-6 h-6" />
                        </div>
                      )}
                    </div>
                  </td>

                  {/* کاربر */}
                  <td className="p-6 align-top">
                    <div className="font-bold text-gray-800">{order.user?.name || "کاربر ناشناس"}</div>
                    <div className="text-xs text-gray-500 mt-1">{order.user?.email || "-"}</div>
                    <div className="text-[10px] bg-gray-100 px-2 py-0.5 rounded inline-block mt-2 font-mono">
                      WP ID: {order.user?.wpId || "?"}
                    </div>
                  </td>

                  {/* وضعیت و تاریخ */}
                  <td className="p-6 align-top">
                    {order.status === 'draft' ? (
                        <span className="inline-flex items-center gap-1 bg-yellow-50 text-yellow-700 px-3 py-1 rounded-full text-xs font-bold border border-yellow-200">
                            <Clock className="w-3 h-3" /> پیش‌نویس (سبد خرید نرفته)
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-1 bg-green-50 text-green-700 px-3 py-1 rounded-full text-xs font-bold border border-green-200">
                            <CheckCircle className="w-3 h-3" /> ارسال شده به ووکامرس
                        </span>
                    )}
                    <div className="text-xs text-gray-400 mt-3 font-mono">
                        {new Date(order.createdAt).toLocaleString('fa-IR')}
                    </div>
                  </td>

                  {/* پرامپت */}
                  <td className="p-6 align-top max-w-xs">
                    <div className="text-[11px] text-gray-500 bg-gray-50 p-3 rounded-xl border border-gray-100 h-24 overflow-y-auto ltr text-left font-mono leading-relaxed">
                      {order.userPrompt}
                    </div>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>

          {orders.length === 0 && (
            <div className="p-20 text-center text-gray-500">
                هنوز هیچ سفارشی ثبت نشده است.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}