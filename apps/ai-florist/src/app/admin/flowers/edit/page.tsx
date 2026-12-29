"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Save, Loader2, Image as ImageIcon, Layers } from "lucide-react";
import Link from "next/link";
import ColorManager from "@/components/admin/ColorManager";

function FlowerFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const isNew = id === "new" || !id;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [allCategories, setAllCategories] = useState<any[]>([]);

  const [formData, setFormData] = useState({
    name: "",
    promptPart: "",
    image: "",
    pricePerStem: 0,
    isMain: true,
    isSecondary: false,
    sendImage: true,
    categoryIds: [] as number[]
  });

  useEffect(() => {
    async function init() {
      try {
        // 1. دریافت همه دسته‌بندی‌ها
        const catRes = await fetch("/api/admin/categories");
        const categories = await catRes.json();
        setAllCategories(Array.isArray(categories) ? categories : []);

        // 2. دریافت اطلاعات گل (اگر ویرایش است)
        if (!isNew && id) {
          const flowerRes = await fetch(`/api/admin/flowers/${id}`);
          const data = await flowerRes.json();
          if (!data.error) {
            setFormData({
              name: data.name || "",
              promptPart: data.promptPart || "",
              image: data.image || "",
              pricePerStem: data.pricePerStem || 0,
              isMain: !!data.isMain,
              isSecondary: !!data.isSecondary,
              sendImage: !!data.sendImage,
              // استخراج آی‌دی دسته‌های فعلی
              categoryIds: data.categories ? data.categories.map((c: any) => c.id) : []
            });
          }
        }
      } catch (err) {
        console.error("Init error:", err);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [isNew, id]);

  const toggleCategory = (catId: number) => {
    setFormData(prev => {
      const exists = prev.categoryIds.includes(catId);
      if (exists) {
        return { ...prev, categoryIds: prev.categoryIds.filter(i => i !== catId) };
      } else {
        return { ...prev, categoryIds: [...prev.categoryIds, catId] };
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const url = isNew ? "/api/admin/flowers" : `/api/admin/flowers/${id}`;
      const method = isNew ? "POST" : "PUT";
      
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      
      if (res.ok) {
        alert("تغییرات با موفقیت ذخیره شد.");
        if (isNew) router.push("/admin/flowers");
        else router.refresh();
      } else {
        alert("خطا در ذخیره سازی");
      }
    } catch (err) {
      alert("خطا در ارتباط با سرور");
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async (e: any) => {
    const file = e.target.files[0];
    if (!file) return;
    const data = new FormData();
    data.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: data });
    const json = await res.json();
    if (json.url) setFormData({ ...formData, image: json.url });
  };

  if (loading) return <div className="p-20 text-center flex justify-center"><Loader2 className="animate-spin w-10 h-10 text-primary" /></div>;

  return (
    <div className="max-w-4xl mx-auto pb-20">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/flowers" className="p-2 bg-white rounded-full hover:bg-gray-100 shadow-sm"><ArrowRight /></Link>
        <h1 className="text-2xl font-bold text-gray-800">{isNew ? "افزودن گل جدید" : `ویرایش ${formData.name}`}</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 space-y-8">
        
        {/* اطلاعات پایه */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">نام گل</label>
            <input className="w-full p-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-primary" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">قیمت هر شاخه (تومان)</label>
            <input type="number" className="w-full p-3 border border-gray-300 rounded-xl ltr text-left outline-none" value={formData.pricePerStem} onChange={e => setFormData({ ...formData, pricePerStem: Number(e.target.value) })} />
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">پرامپت توصیفی (فارسی یا انگلیسی)</label>
          <input className="w-full p-3 border border-gray-300 rounded-xl outline-none" value={formData.promptPart} onChange={e => setFormData({ ...formData, promptPart: e.target.value })} required />
        </div>

        {/* بخش انتخاب دسته‌بندی (اینجا باید دیده شود) */}
        <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200">
          <div className="flex items-center gap-2 mb-4 text-gray-800">
            <Layers className="w-5 h-5 text-primary" />
            <h3 className="font-bold">تخصیص به دسته‌بندی‌ها</h3>
          </div>
          <p className="text-xs text-gray-500 mb-4">مشخص کنید این گل در کدام محصولات (باکس، سبد و...) نمایش داده شود. اگر هیچ کدام را انتخاب نکنید، به صورت عمومی در همه نمایش داده می‌شود.</p>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {allCategories.map(cat => (
              <label key={cat.id} className={`flex items-center gap-2 p-3 rounded-xl border cursor-pointer transition-all ${formData.categoryIds.includes(cat.id) ? 'bg-primary/10 border-primary text-primary font-bold' : 'bg-white border-gray-200 text-gray-600 hover:border-primary/50'}`}>
                <input 
                  type="checkbox" 
                  className="hidden" 
                  checked={formData.categoryIds.includes(cat.id)}
                  onChange={() => toggleCategory(cat.id)}
                />
                <span className="text-sm">{cat.name}</span>
              </label>
            ))}
          </div>
        </div>

        {/* تصویر */}
        <div className="flex items-center gap-6 p-4 bg-gray-50 rounded-2xl border border-gray-200">
          <div className="w-24 h-24 bg-white rounded-xl border-2 border-dashed border-gray-300 overflow-hidden flex items-center justify-center relative">
            {formData.image ? <img src={formData.image} alt="Flower" className="w-full h-full object-cover" /> : <ImageIcon className="text-gray-300" />}
          </div>
          <div className="flex-1">
            <label className="block text-sm font-bold text-gray-700 mb-2">تصویر گل</label>
            <input type="file" onChange={handleUpload} className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 cursor-pointer" />
          </div>
        </div>

        {/* تنظیمات نوع */}
        <div className="flex flex-wrap gap-6 p-4 border border-gray-100 rounded-2xl">
          <label className="flex items-center gap-2 cursor-pointer font-medium"><input type="checkbox" className="w-5 h-5 accent-primary" checked={formData.isMain} onChange={e => setFormData({ ...formData, isMain: e.target.checked })} /> گل اصلی</label>
          <label className="flex items-center gap-2 cursor-pointer font-medium"><input type="checkbox" className="w-5 h-5 accent-primary" checked={formData.isSecondary} onChange={e => setFormData({ ...formData, isSecondary: e.target.checked })} /> گل فرعی</label>
          <label className="flex items-center gap-2 cursor-pointer font-medium"><input type="checkbox" className="w-5 h-5 accent-primary" checked={formData.sendImage} onChange={e => setFormData({ ...formData, sendImage: e.target.checked })} /> ارسال تصویر به AI</label>
        </div>

        <button disabled={saving} className="bg-gray-900 hover:bg-primary text-white px-8 py-4 rounded-2xl font-bold w-full shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50">
          {saving ? <Loader2 className="animate-spin w-5 h-5" /> : <Save className="w-5 h-5" />}
          <span>ذخیره نهایی اطلاعات گل</span>
        </button>
      </form>

      {!isNew && id && <ColorManager flowerId={Number(id)} />}
    </div>
  );
}

export default function FlowerFormPage() {
  return <Suspense fallback={<div className="p-10 text-center">Loading...</div>}><FlowerFormContent /></Suspense>;
}