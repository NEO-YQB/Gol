"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Save, Loader2 } from "lucide-react";
import Link from "next/link";
import AccessoryColorManager from "@/components/admin/AccessoryColorManager";

function AccessoryFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const isNew = id === "new" || !id;

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    promptPart: "",
    price: 0,
    sendImage: false
  });

  useEffect(() => {
    if (!isNew && id) {
      fetch(`/api/admin/accessories/${id}`)
        .then(res => res.json())
        .then(data => {
            if(!data.error) setFormData({
                name: data.name ?? "",
                promptPart: data.promptPart ?? "",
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
    const url = isNew ? "/api/admin/accessories" : `/api/admin/accessories/${id}`;
    const method = isNew ? "POST" : "PUT";
    
    await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
    });
    
    if(isNew) {
        alert("ذخیره شد. حالا رنگ‌ها را اضافه کنید.");
        router.push("/admin/accessories"); 
    } else {
        alert("ذخیره شد");
        router.refresh();
    }
    setSaving(false);
  };

  if (loading) return <div className="p-20 text-center">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto pb-20">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/accessories" className="p-2 bg-white rounded-full hover:bg-gray-100 shadow-sm"><ArrowRight /></Link>
        <h1 className="text-2xl font-bold">{isNew ? "لوازم جدید" : `ویرایش ${formData.name}`}</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl shadow-sm space-y-6">
        <div className="grid grid-cols-2 gap-6">
            <div>
                <label className="block text-sm font-bold mb-2">نام وسیله</label>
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

        <button disabled={saving} className="bg-gray-900 text-white px-8 py-3 rounded-xl font-bold w-full">{saving ? "..." : "ذخیره"}</button>
      </form>

      {!isNew && id && <AccessoryColorManager accessoryId={Number(id)} />}
    </div>
  );
}

export default function AccessoryFormPage() {
  return <Suspense fallback={<div>Loading...</div>}><AccessoryFormContent /></Suspense>;
}