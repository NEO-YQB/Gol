"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Save, Loader2, Image as ImageIcon } from "lucide-react";
import Link from "next/link";

function FillerFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const isNew = id === "new" || !id;

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    promptPart: "",
    image: "",
    price: 0,
    sendImage: false
  });

  useEffect(() => {
    if (!isNew && id) {
      fetch(`/api/admin/fillers/${id}`)
        .then(res => res.json())
        .then(data => {
            if(!data.error) setFormData({
                name: data.name ?? "",
                promptPart: data.promptPart ?? "",
                image: data.image ?? "",
                price: data.price ?? 0,
                sendImage: !!data.sendImage
            });
            setLoading(false);
        });
    }
  }, [isNew, id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const url = isNew ? "/api/admin/fillers" : `/api/admin/fillers/${id}`;
    const method = isNew ? "POST" : "PUT";
    
    await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
    });
    
    alert("ذخیره شد");
    if (isNew) router.push("/admin/fillers"); else router.refresh();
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
        <Link href="/admin/fillers" className="p-2 bg-white rounded-full hover:bg-gray-100 shadow-sm"><ArrowRight /></Link>
        <h1 className="text-2xl font-bold">{isNew ? "پرکننده جدید" : `ویرایش ${formData.name}`}</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl shadow-sm space-y-6">
        <div className="grid grid-cols-2 gap-6">
            <div>
                <label className="block text-sm font-bold mb-2">نام آیتم</label>
                <input className="w-full p-3 border rounded-xl" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
            </div>
            <div>
                <label className="block text-sm font-bold mb-2">قیمت</label>
                <input type="number" className="w-full p-3 border rounded-xl ltr text-left" value={formData.price} onChange={e => setFormData({...formData, price: Number(e.target.value)})} />
            </div>
        </div>

        <div>
            <label className="block text-sm font-bold mb-2">پرامپت انگلیسی</label>
            <input className="w-full p-3 border rounded-xl ltr text-left" value={formData.promptPart} onChange={e => setFormData({...formData, promptPart: e.target.value})} required />
        </div>

        {/* تصویر */}
        <div className="flex items-center gap-4 border p-4 rounded-xl">
            <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center">
                {formData.image ? <img src={formData.image} className="w-full h-full object-cover"/> : <ImageIcon className="text-gray-400"/>}
            </div>
            <input type="file" onChange={handleUpload} className="text-sm" />
        </div>

        <div className="flex gap-6 p-4 bg-gray-50 rounded-xl">
            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={formData.sendImage} onChange={e => setFormData({...formData, sendImage: e.target.checked})} className="w-5 h-5"/> ارسال تصویر به AI (اگر شکل خاصی دارد)</label>
        </div>

        <button disabled={saving} className="bg-gray-900 text-white px-8 py-3 rounded-xl font-bold w-full">{saving ? "..." : "ذخیره"}</button>
      </form>
    </div>
  );
}

export default function FillerFormPage() {
  return <Suspense fallback={<div>Loading...</div>}><FillerFormContent /></Suspense>;
}