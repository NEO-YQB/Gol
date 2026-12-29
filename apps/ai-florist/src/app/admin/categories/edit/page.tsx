"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Save, Loader2, Image as ImageIcon } from "lucide-react";
import Link from "next/link";
// ایمپورت کامپوننت جدید
import SizeManager from "@/components/admin/SizeManager";

function CategoryFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const id = searchParams.get("id");
  const isNew = id === "new" || !id;

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    promptPart: "",
    basePrice: 0,
    image: "",
    sendImage: false,
    isActive: true,
  });

  useEffect(() => {
    if (!isNew && id) {
      fetch(`/api/admin/categories/${id}`)
        .then((res) => res.json())
        .then((data) => {
          if (!data.error) {
            setFormData({
              name: data.name ?? "",
              slug: data.slug ?? "",
              promptPart: data.promptPart ?? "",
              basePrice: data.basePrice ?? 0,
              image: data.image ?? "",
              sendImage: !!data.sendImage,
              isActive: data.isActive ?? true,
            });
          }
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [isNew, id]);

  const handleChange = (e: any) => {
    const { name, value, type, checked } = e.target;
    let finalValue = value;
    if (type === "number") finalValue = value === "" ? 0 : parseFloat(value);

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : finalValue,
    }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    setSaving(true);
    try {
      const uploadData = new FormData();
      uploadData.append("file", e.target.files[0]);
      const res = await fetch("/api/upload", { method: "POST", body: uploadData });
      const data = await res.json();
      if (data.url) setFormData((prev) => ({ ...prev, image: data.url }));
    } catch {
      alert("خطا در آپلود");
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const apiEndpoint = isNew ? "/api/admin/categories" : `/api/admin/categories/${id}`;
      const method = isNew ? "POST" : "PUT";

      const res = await fetch(apiEndpoint, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        // در حالت جدید، باید صفحه را ریلود کنیم تا ID بگیریم و بتوانیم سایز اضافه کنیم
        if (isNew) {
            const newData = await res.json();
            alert("دسته‌بندی ساخته شد. حالا می‌توانید سایزها را اضافه کنید.");
            // هدایت به صفحه ویرایش همین دسته جدید
            router.push(`/admin/categories/edit?id=${newData.id}`);
        } else {
            alert("تغییرات ذخیره شد");
            router.refresh();
        }
      } else {
        alert("خطا در ذخیره");
      }
    } catch {
      alert("خطا در ارتباط");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-20 text-center">در حال بارگذاری...</div>;

  return (
    <div className="max-w-4xl mx-auto pb-20">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/categories" className="p-2 bg-white rounded-full shadow-sm">
          <ArrowRight className="w-5 h-5 text-gray-600" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-800">
          {isNew ? "افزودن دسته‌بندی جدید" : `ویرایش: ${formData.name}`}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 space-y-6">
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold mb-2">نام دسته</label>
            <input name="name" value={formData.name} onChange={handleChange} className="w-full p-3 border rounded-xl" required />
          </div>
          <div>
            <label className="block text-sm font-bold mb-2">Slug</label>
            <input name="slug" value={formData.slug} onChange={handleChange} className="w-full p-3 border rounded-xl text-left" dir="ltr" required />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold mb-2">قیمت پایه</label>
            <input type="number" name="basePrice" value={formData.basePrice} onChange={handleChange} className="w-full p-3 border rounded-xl text-left" dir="ltr" />
          </div>
          <div>
            <label className="block text-sm font-bold mb-2">پرامپت</label>
            <input name="promptPart" value={formData.promptPart} onChange={handleChange} className="w-full p-3 border rounded-xl text-left" dir="ltr" required />
          </div>
        </div>

        <div className="flex items-center gap-6 p-4 border rounded-2xl bg-gray-50">
          <div className="w-24 h-24 bg-white rounded-xl border flex items-center justify-center overflow-hidden">
            {formData.image ? <img src={formData.image} alt="Preview" className="w-full h-full object-cover" /> : <ImageIcon className="w-8 h-8 text-gray-300" />}
          </div>
          <div className="flex-1">
            <input type="file" accept="image/*" onChange={handleImageUpload} className="block w-full text-sm" />
          </div>
        </div>

        <div className="flex items-center gap-4 p-4 border rounded-xl">
          <input type="checkbox" name="sendImage" checked={formData.sendImage} onChange={handleChange} className="w-5 h-5" />
          <label>ارسال تصویر به هوش مصنوعی</label>
        </div>

        <div className="pt-4 text-left">
          <button type="submit" disabled={saving} className="bg-gray-900 text-white font-bold py-3 px-8 rounded-xl shadow-lg disabled:opacity-50">
            {saving ? <Loader2 className="animate-spin" /> : <Save />}
          </button>
        </div>

      </form>

      {/* بخش مدیریت سایزها (فقط اگر دسته ایجاد شده باشد) */}
      {!isNew && id && (
        <SizeManager categoryId={Number(id)} />
      )}
    </div>
  );
}

export default function CategoryFormPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Loading...</div>}>
      <CategoryFormContent />
    </Suspense>
  );
}