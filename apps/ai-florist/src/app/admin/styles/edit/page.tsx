"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Save, Loader2, Image as ImageIcon } from "lucide-react";
import Link from "next/link";

function StyleFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const isNew = id === "new" || !id;

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    name: "",
    promptPart: "",
    colorCode: "#000000",
    image: "",
    priceModifier: 0,
    sendImage: false,
    isActive: true
  });

  useEffect(() => {
    if (!isNew && id) {
      fetch(`/api/admin/container-styles/${id}`)
        .then(res => res.json())
        .then(data => {
            if(!data.error) {
                setFormData({
                    name: data.name ?? "",
                    promptPart: data.promptPart ?? "",
                    colorCode: data.colorCode ?? "#000000",
                    image: data.image ?? "",
                    priceModifier: data.priceModifier ?? 0,
                    sendImage: !!data.sendImage,
                    isActive: data.isActive ?? true
                });
            }
            setLoading(false);
        });
    }
  }, [isNew, id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const url = isNew ? "/api/admin/container-styles" : `/api/admin/container-styles/${id}`;
    const method = isNew ? "POST" : "PUT";
    
    try {
        const res = await fetch(url, {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(formData)
        });
        
        if(res.ok) {
            alert("ذخیره شد!");
            router.push("/admin/styles");
            router.refresh();
        } else {
            alert("خطا در ذخیره");
        }
    } catch {
        alert("خطا در ارتباط");
    }
    setSaving(false);
  };

  const handleUpload = async (e: any) => {
    const file = e.target.files[0];
    if(!file) return;
    const data = new FormData();
    data.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: data });
    const json = await res.json();
    if(json.url) setFormData({...formData, image: json.url});
  };

  if (loading) return <div className="p-20 text-center">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto pb-20">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/styles" className="p-2 bg-white rounded-full hover:bg-gray-100 shadow-sm"><ArrowRight /></Link>
        <h1 className="text-2xl font-bold">{isNew ? "طرح جدید" : `ویرایش ${formData.name}`}</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl shadow-sm space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <label className="block text-sm font-bold mb-2">نام طرح (مثلا: مخملی قرمز)</label>
                <input className="w-full p-3 border rounded-xl" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
            </div>
            <div>
                <label className="block text-sm font-bold mb-2">قیمت اضافه (+)</label>
                <input type="number" className="w-full p-3 border rounded-xl ltr text-left" value={formData.priceModifier} onChange={e => setFormData({...formData, priceModifier: Number(e.target.value)})} />
            </div>
        </div>

        <div>
            <label className="block text-sm font-bold mb-2">پرامپت انگلیسی</label>
            <input className="w-full p-3 border rounded-xl ltr text-left" value={formData.promptPart} onChange={e => setFormData({...formData, promptPart: e.target.value})} required placeholder="ex: red velvet texture box" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* انتخاب رنگ */}
            <div>
                <label className="block text-sm font-bold mb-2">کد رنگ (برای نمایش در سایت)</label>
                <div className="flex gap-2">
                    <input type="color" className="h-12 w-20 rounded cursor-pointer border" value={formData.colorCode} onChange={e => setFormData({...formData, colorCode: e.target.value})} />
                    <input className="w-full p-3 border rounded-xl ltr text-left" value={formData.colorCode} onChange={e => setFormData({...formData, colorCode: e.target.value})} />
                </div>
            </div>

            {/* آپلود بافت */}
            <div>
                <label className="block text-sm font-bold mb-2">تصویر بافت (اختیاری)</label>
                <div className="flex items-center gap-4 border p-2 rounded-xl">
                    <div className="w-12 h-12 bg-gray-100 rounded overflow-hidden flex items-center justify-center">
                        {formData.image ? <img src={formData.image} className="w-full h-full object-cover"/> : <ImageIcon className="text-gray-400 w-6 h-6"/>}
                    </div>
                    <input type="file" onChange={handleUpload} className="text-sm w-full" />
                </div>
            </div>
        </div>

        <div className="flex gap-6 p-4 bg-gray-50 rounded-xl">
            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={formData.isActive} onChange={e => setFormData({...formData, isActive: e.target.checked})} className="w-5 h-5"/> فعال در سایت</label>
            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={formData.sendImage} onChange={e => setFormData({...formData, sendImage: e.target.checked})} className="w-5 h-5"/> ارسال تصویر بافت به AI</label>
        </div>

        <button disabled={saving} className="bg-gray-900 text-white px-8 py-3 rounded-xl font-bold w-full shadow-lg hover:bg-primary transition-colors">
            {saving ? "..." : "ذخیره تغییرات"}
        </button>
      </form>
    </div>
  );
}

export default function StyleFormPage() {
  return <Suspense fallback={<div>Loading...</div>}><StyleFormContent /></Suspense>;
}