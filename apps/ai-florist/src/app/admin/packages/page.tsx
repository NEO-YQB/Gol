"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Package, Calendar, Coins } from "lucide-react";

export default function PackagesPage() {
  const [packages, setPackages] = useState<any[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newPkg, setNewPkg] = useState({ name: "", credits: 10, durationDays: 30, price: 0 });

  useEffect(() => {
    fetch("/api/admin/packages").then(res => res.json()).then(setPackages);
  }, []);

  const handleAdd = async () => {
    const res = await fetch("/api/admin/packages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...newPkg, isActive: true })
    });

    if (res.ok) {
        // *** اصلاح شده: اول داده را می‌گیریم ***
        const createdPackage = await res.json();
        
        // *** سپس استیت را آپدیت می‌کنیم ***
        setPackages(prev => [...prev, createdPackage]); 
        
        setIsAdding(false);
        setNewPkg({ name: "", credits: 10, durationDays: 30, price: 0 });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("حذف شود؟")) return;
    await fetch(`/api/admin/packages?id=${id}`, { method: "DELETE" });
    setPackages(prev => prev.filter(p => p.id !== id));
  };

  return (
    <div className="max-w-5xl mx-auto pb-20">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">مدیریت پکیج‌های فروش</h1>
        <button onClick={() => setIsAdding(true)} className="bg-gray-900 text-white px-6 py-3 rounded-xl flex gap-2 font-bold hover:bg-primary transition-colors shadow-lg">
          <Plus /> پکیج جدید
        </button>
      </div>

      {isAdding && (
        <div className="bg-white p-6 rounded-3xl shadow-sm mb-8 border border-blue-100 animate-in slide-in-from-top-2">
          <h3 className="font-bold mb-4 text-gray-700">تعریف پکیج جدید</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input placeholder="نام (مثلا: اشتراک طلایی)" className="p-3 border rounded-xl outline-none focus:ring-2 focus:ring-primary" value={newPkg.name} onChange={e => setNewPkg({...newPkg, name: e.target.value})} />
            <input type="number" placeholder="تعداد اعتبار" className="p-3 border rounded-xl outline-none focus:ring-2 focus:ring-primary text-left" dir="ltr" value={newPkg.credits} onChange={e => setNewPkg({...newPkg, credits: Number(e.target.value)})} />
            <input type="number" placeholder="مدت (روز)" className="p-3 border rounded-xl outline-none focus:ring-2 focus:ring-primary text-left" dir="ltr" value={newPkg.durationDays} onChange={e => setNewPkg({...newPkg, durationDays: Number(e.target.value)})} />
            <input type="number" placeholder="قیمت (تومان)" className="p-3 border rounded-xl outline-none focus:ring-2 focus:ring-primary text-left" dir="ltr" value={newPkg.price} onChange={e => setNewPkg({...newPkg, price: Number(e.target.value)})} />
          </div>
          <div className="flex justify-end gap-2 mt-6">
            <button onClick={() => setIsAdding(false)} className="px-6 py-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors">لغو</button>
            <button onClick={handleAdd} className="bg-green-600 text-white px-8 py-2 rounded-xl font-bold hover:bg-green-700 transition-colors shadow-md">ذخیره</button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {packages.map(pkg => (
          <div key={pkg.id} className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm relative overflow-hidden group hover:border-primary/30 transition-colors">
            <div className="absolute top-0 right-0 bg-gray-100 px-4 py-1 rounded-bl-2xl text-xs font-bold text-gray-500">
              {pkg.isActive ? "فعال" : "غیرفعال"}
            </div>
            
            <h3 className="text-xl font-bold text-gray-800 mt-2">{pkg.name}</h3>
            <div className="text-2xl font-bold text-green-600 mt-2">{pkg.price.toLocaleString()} <span className="text-sm text-gray-500 font-normal">تومان</span></div>
            
            <div className="mt-6 space-y-3">
                <div className="flex items-center gap-2 text-gray-600 bg-yellow-50 p-2 rounded-lg">
                    <Coins className="w-5 h-5 text-yellow-500" />
                    <span className="font-bold">{pkg.credits}</span> <span>اعتبار تصویر</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600 bg-blue-50 p-2 rounded-lg">
                    <Calendar className="w-5 h-5 text-blue-500" />
                    <span className="font-bold">{pkg.durationDays}</span> <span>روز اعتبار</span>
                </div>
            </div>

            <button onClick={() => handleDelete(pkg.id)} className="absolute bottom-4 left-4 p-2 text-red-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                <Trash2 className="w-5 h-5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}