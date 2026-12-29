"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Edit, Trash2, Flower, Loader2, Image as ImageIcon } from "lucide-react";

export default function FlowersListPage() {
  const [flowers, setFlowers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFlowers = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/flowers");
      const data = await res.json();
      setFlowers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFlowers();
  }, []);

  const handleDelete = async (id: number) => {
    if(!confirm("آیا از حذف این گل اطمینان دارید؟")) return;
    await fetch(`/api/admin/flowers/${id}`, { method: "DELETE" });
    fetchFlowers();
  };

  if (loading) return (
    <div className="flex justify-center p-20">
      <Loader2 className="animate-spin w-10 h-10 text-primary" />
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto pb-20">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">مدیریت گل‌ها</h1>
          <p className="text-gray-500 mt-1">لیست تمام گل‌های موجود در سیستم</p>
        </div>
        <Link href="/admin/flowers/edit?id=new" className="bg-primary text-white px-6 py-3 rounded-xl flex items-center gap-2 font-bold shadow-lg hover:bg-pink-600 transition-all">
          <Plus className="w-5 h-5" /> گل جدید
        </Link>
      </div>

      {flowers.length === 0 ? (
        <div className="bg-white p-20 text-center rounded-3xl border border-dashed border-gray-300 text-gray-400">
           گلی پیدا نشد. برای شروع دکمه "گل جدید" را بزنید.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {flowers.map(flower => (
            <div key={flower.id} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col gap-4 group hover:shadow-md transition-all">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-2xl bg-gray-100 overflow-hidden border border-gray-200">
                  {flower.image ? (
                    <img src={flower.image} alt={flower.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                      <ImageIcon className="w-8 h-8" />
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg text-gray-800">{flower.name}</h3>
                  <div className="text-primary font-mono font-bold">{flower.pricePerStem.toLocaleString()} <span className="text-[10px] text-gray-400">تومان/شاخه</span></div>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {flower.isMain && <span className="bg-blue-50 text-blue-600 text-[10px] font-bold px-2 py-1 rounded-md border border-blue-100">گل اصلی</span>}
                {flower.isSecondary && <span className="bg-purple-50 text-purple-600 text-[10px] font-bold px-2 py-1 rounded-md border border-purple-100">گل فرعی</span>}
                {flower.categories?.length > 0 ? (
                    flower.categories.map((c: any) => (
                        <span key={c.id} className="bg-gray-100 text-gray-600 text-[10px] px-2 py-1 rounded-md">
                            {c.name}
                        </span>
                    ))
                ) : (
                    <span className="bg-yellow-50 text-yellow-700 text-[10px] font-bold px-2 py-1 rounded-md border border-yellow-100">عمومی (در همه دسته‌ها)</span>
                )}
              </div>

              <div className="mt-auto flex gap-2 pt-4 border-t border-gray-50">
                <Link 
                  href={`/admin/flowers/edit?id=${flower.id}`} 
                  className="flex-1 bg-gray-900 text-white text-center py-2.5 rounded-xl hover:bg-primary transition-colors text-sm font-bold"
                >
                  ویرایش
                </Link>
                <button 
                  onClick={() => handleDelete(flower.id)} 
                  className="px-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all border border-red-100"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}