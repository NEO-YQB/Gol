"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Edit, Trash2, Sprout, Loader2 } from "lucide-react";

export default function FillersListPage() {
  const [fillers, setFillers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/fillers")
      .then(res => res.json())
      .then(data => { setFillers(data); setLoading(false); });
  }, []);

  const handleDelete = async (id: number) => {
    if(!confirm("حذف شود؟")) return;
    await fetch(`/api/admin/fillers/${id}`, { method: "DELETE" });
    setFillers(prev => prev.filter(f => f.id !== id));
  };

  if (loading) return <div className="p-20 text-center"><Loader2 className="animate-spin inline" /></div>;

  return (
    <div className="max-w-6xl mx-auto pb-20">
      <div className="flex justify-between items-center mb-8">
        <div>
            <h1 className="text-3xl font-bold text-gray-800">مدیریت پرکننده‌ها</h1>
            <p className="text-gray-500 mt-1">تزئینات سبز و مکمل (مثل برگ، گل عروس و...)</p>
        </div>
        <Link href="/admin/fillers/edit?id=new" className="bg-primary text-white px-6 py-3 rounded-xl flex gap-2 font-bold shadow-lg">
          <Plus /> آیتم جدید
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {fillers.map(item => (
          <div key={item.id} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-green-50 overflow-hidden flex items-center justify-center">
                {item.image ? (
                    <img src={item.image} className="w-full h-full object-cover" />
                ) : (
                    <Sprout className="w-8 h-8 text-green-600" />
                )}
              </div>
              <div>
                <h3 className="font-bold text-lg">{item.name}</h3>
                <div className="text-gray-500 text-sm">{item.price.toLocaleString()} تومان</div>
              </div>
            </div>
            
            <div className="mt-auto flex gap-2 pt-4 border-t">
              <Link href={`/admin/fillers/edit?id=${item.id}`} className="flex-1 bg-gray-100 text-center py-2 rounded-lg hover:bg-gray-200">ویرایش</Link>
              <button onClick={() => handleDelete(item.id)} className="px-3 bg-red-50 text-red-500 rounded-lg hover:bg-red-100"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}