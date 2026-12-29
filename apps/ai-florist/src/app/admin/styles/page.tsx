"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Edit, Trash2, Loader2, Palette } from "lucide-react";

export default function StylesListPage() {
  const [styles, setStyles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/container-styles")
      .then(res => res.json())
      .then(data => { setStyles(data); setLoading(false); });
  }, []);

  const handleDelete = async (id: number) => {
    if(!confirm("حذف شود؟")) return;
    await fetch(`/api/admin/container-styles/${id}`, { method: "DELETE" });
    setStyles(prev => prev.filter(s => s.id !== id));
  };

  if (loading) return <div className="p-20 text-center"><Loader2 className="animate-spin inline" /></div>;

  return (
    <div className="max-w-6xl mx-auto pb-20">
      <div className="flex justify-between items-center mb-8">
        <div>
            <h1 className="text-3xl font-bold text-gray-800">مدیریت جنس و رنگ ظرف</h1>
            <p className="text-gray-500 mt-1">طرح‌های بدنه باکس یا سبد (مخملی، چوبی، ...)</p>
        </div>
        <Link href="/admin/styles/edit?id=new" className="bg-primary text-white px-6 py-3 rounded-xl flex gap-2 font-bold shadow-lg">
          <Plus /> طرح جدید
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {styles.map(style => (
          <div key={style.id} className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 flex flex-col gap-4 group hover:-translate-y-1 transition-all duration-300">
            
            {/* نمایش رنگ یا تصویر */}
            <div className="aspect-square rounded-2xl overflow-hidden relative shadow-inner border border-gray-100">
                {style.image ? (
                    <img src={style.image} className="w-full h-full object-cover" />
                ) : (
                    <div 
                        className="w-full h-full flex items-center justify-center"
                        style={{ backgroundColor: style.colorCode || '#f3f4f6' }}
                    >
                        {!style.colorCode && <Palette className="text-gray-300" />}
                    </div>
                )}
            </div>

            <div className="flex justify-between items-start">
                <div>
                    <h3 className="font-bold text-lg text-gray-800">{style.name}</h3>
                    <div className="text-xs text-gray-500 font-mono mt-1">{style.promptPart}</div>
                </div>
                {style.priceModifier > 0 && (
                    <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-lg font-bold">
                        +{style.priceModifier.toLocaleString()}
                    </span>
                )}
            </div>

            <div className="mt-auto flex gap-2 pt-2">
              <Link href={`/admin/styles/edit?id=${style.id}`} className="flex-1 bg-gray-50 text-blue-600 text-center py-2 rounded-xl hover:bg-blue-50 border border-transparent hover:border-blue-200 transition-colors">ویرایش</Link>
              <button onClick={() => handleDelete(style.id)} className="px-3 bg-gray-50 text-red-500 rounded-xl hover:bg-red-50 hover:border-red-200 border border-transparent"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}