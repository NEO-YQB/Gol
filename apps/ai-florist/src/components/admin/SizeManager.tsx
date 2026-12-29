"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, Edit2, Save, Loader2, Ruler } from "lucide-react";
import ShapeManager from "./ShapeManager";

interface Size {
  id: number;
  name: string;
  flowerCount: number;
  priceModifier: number;
  promptPart: string;
}

export default function SizeManager({ categoryId }: { categoryId: number }) {
  const [sizes, setSizes] = useState<Size[]>([]);
  const [loading, setLoading] = useState(true);
  
  // حالت ویرایش/افزودن
  const [isEditing, setIsEditing] = useState<number | "new" | null>(null);
  const [formData, setFormData] = useState<Partial<Size>>({});
  const [saving, setSaving] = useState(false);

  // دریافت لیست سایزها
  const fetchSizes = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/sizes?categoryId=${categoryId}`);
      const data = await res.json();
      setSizes(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (categoryId) fetchSizes();
  }, [categoryId]);

  // شروع ویرایش یا افزودن
  const startEdit = (size?: Size) => {
    if (size) {
      setIsEditing(size.id);
      setFormData(size);
    } else {
      setIsEditing("new");
      setFormData({ name: "", flowerCount: 0, priceModifier: 0, promptPart: "" });
    }
  };

  // لغو
  const cancelEdit = () => {
    setIsEditing(null);
    setFormData({});
  };

  // ذخیره
  const handleSave = async () => {
    setSaving(true);
    try {
      const method = isEditing === "new" ? "POST" : "PUT";
      const body = isEditing === "new" 
        ? { ...formData, categoryId } 
        : { ...formData, id: isEditing };

      const res = await fetch("/api/admin/sizes", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        await fetchSizes();
        cancelEdit();
      } else {
        alert("خطا در ذخیره سازی");
      }
    } catch (error) {
      alert("خطا در ارتباط");
    } finally {
      setSaving(false);
    }
  };

  // حذف
  const handleDelete = async (id: number) => {
    if (!confirm("آیا از حذف این سایز مطمئن هستید؟")) return;
    try {
      const res = await fetch(`/api/admin/sizes?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        setSizes(prev => prev.filter(s => s.id !== id));
      }
    } catch (error) {
      alert("خطا در حذف");
    }
  };

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-3xl p-6 mt-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          <Ruler className="w-5 h-5 text-gray-500" />
          مدیریت سایزها
        </h2>
        
        {!isEditing && (
          <button 
            onClick={() => startEdit()}
            className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-xl text-sm font-bold hover:bg-gray-100 flex items-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" />
            افزودن سایز
          </button>
        )}
      </div>

      {/* فرم افزودن/ویرایش */}
      {isEditing && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-blue-100 mb-6 animate-in slide-in-from-top-2">
          <h3 className="font-bold text-gray-700 mb-4 text-sm">
            {isEditing === "new" ? "تعریف سایز جدید" : "ویرایش سایز"}
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">نام سایز</label>
              <input 
                value={formData.name || ""}
                onChange={e => setFormData({...formData, name: e.target.value})}
                placeholder="مثال: بزرگ"
                className="w-full p-2 border rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">تعداد گل</label>
              <input 
                type="number"
                value={formData.flowerCount}
                onChange={e => setFormData({...formData, flowerCount: parseInt(e.target.value) || 0})}
                className="w-full p-2 border rounded-lg text-sm text-left"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">قیمت اضافه (+)</label>
              <input 
                type="number"
                value={formData.priceModifier}
                onChange={e => setFormData({...formData, priceModifier: parseInt(e.target.value) || 0})}
                placeholder="0"
                className="w-full p-2 border rounded-lg text-sm text-left"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">پرامپت (انگلیسی)</label>
              <input 
                value={formData.promptPart || ""}
                onChange={e => setFormData({...formData, promptPart: e.target.value})}
                placeholder="ex: huge size"
                className="w-full p-2 border rounded-lg text-sm text-left"
                dir="ltr"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button onClick={cancelEdit} className="px-4 py-2 text-gray-500 text-sm hover:bg-gray-100 rounded-lg">انصراف</button>
            <button 
              onClick={handleSave} 
              disabled={saving}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-bold hover:bg-blue-700 flex items-center gap-2"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              ذخیره
            </button>
          </div>
        </div>
      )}

      {/* لیست سایزها */}
      {loading ? (
        <div className="text-center py-10 text-gray-400">در حال بارگذاری...</div>
      ) : sizes.length === 0 ? (
        <div className="text-center py-8 bg-white rounded-xl border border-dashed border-gray-300 text-gray-400 text-sm">
          هنوز سایزی تعریف نشده است.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {sizes.map(size => (
            <div key={size.id} className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
              
              {/* ردیف بالا: اطلاعات سایز و دکمه‌های ویرایش/حذف */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-4 mb-2">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-lg shadow-inner">
                    {size.flowerCount}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800 text-lg">{size.name}</h4>
                    <div className="text-xs text-gray-500 flex flex-wrap gap-2 mt-1">
                      <span className="bg-green-50 text-green-700 px-2 py-0.5 rounded">+{size.priceModifier.toLocaleString()} تومان</span>
                      <span className="font-mono bg-gray-100 px-2 py-0.5 rounded border">{size.promptPart}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => startEdit(size)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-100"
                    title="ویرایش سایز"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleDelete(size.id)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
                    title="حذف سایز"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* --- بخش مدیریت شکل‌ها (زیرمجموعه سایز) --- */}
              <ShapeManager sizeId={size.id} />

            </div>
          ))}
        </div>
      )}
    </div>
  );
}