"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Edit, Trash2, Gift, Loader2 } from "lucide-react";

export default function AccessoriesListPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/accessories")
      .then(res => res.json())
      .then(data => { setItems(data); setLoading(false); });
  }, []);

  const handleDelete = async (id: number) => {
    if(!confirm("حذف شود؟")) return;
    await fetch(`/api/admin/accessories/${id}`, { method: "DELETE" });
    setItems(prev => prev.filter(i => i.id !== id));
  };

  if (loading) return <div className="p-20 text-center"><Loader2 className="animate-spin inline" /></div>;

  return (
    <div className="max-w-6xl mx-auto pb-20">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">مدیریت لوازم جانبی</h1>
        <Link href="/admin/accessories/edit?id=new" className="bg-primary text-white px-6 py-3 rounded-xl flex gap-2 font-bold">
          <Plus /> جدید
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {items.map(item => (
          <div key={item.id} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-pink-50 flex items-center justify-center text-pink-500">
                <Gift className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-bold text-lg">{item.name}</h3>
                <div className="text-gray-500 text-sm">{item.price.toLocaleString()} تومان</div>
              </div>
            </div>
            
            <div className="mt-auto flex gap-2 pt-4 border-t">
              <Link href={`/admin/accessories/edit?id=${item.id}`} className="flex-1 bg-gray-100 text-center py-2 rounded-lg hover:bg-gray-200">ویرایش</Link>
              <button onClick={() => handleDelete(item.id)} className="px-3 bg-red-50 text-red-500 rounded-lg hover:bg-red-100"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}