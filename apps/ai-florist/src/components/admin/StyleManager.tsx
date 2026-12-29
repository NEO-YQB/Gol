"use client";
import { useState, useEffect } from "react";
import { Plus, Trash2, Palette, Save, Loader2, Image as ImageIcon, Upload } from "lucide-react";

export default function StyleManager({ shapeId }: { shapeId: number }) {
  const [styles, setStyles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [saving, setSaving] = useState(false);

  // دیتای فرم جدید
  const [newStyle, setNewStyle] = useState({ 
    name: "", 
    promptPart: "", 
    colorCode: "#ffffff", 
    priceModifier: 0,
    image: "" ,
    sendImage: true
  });

  const fetchStyles = async () => {
    setLoading(true);
    const res = await fetch(`/api/admin/container-styles?shapeId=${shapeId}`);
    const data = await res.json();
    setStyles(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => { if (shapeId) fetchStyles(); }, [shapeId]);

  // هندلر آپلود تصویر مخصوص طرح
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSaving(true);
    const data = new FormData();
    data.append("file", file);

    try {
      const res = await fetch("/api/upload", { method: "POST", body: data });
      const json = await res.json();
      if (json.url) {
        setNewStyle(prev => ({ ...prev, image: json.url }));
      }
    } catch (err) {
      alert("خطا در آپلود تصویر");
    } finally {
      setSaving(false);
    }
  };

  const handleAdd = async () => {
    if (!newStyle.name) return alert("نام طرح الزامی است");
    setSaving(true);
    try {
        const res = await fetch("/api/admin/container-styles", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...newStyle, shapeId, isActive: true })
          });
          
          if (res.ok) {
              setIsAdding(false);
              // اصلاح شده: ریست کردن فرم با تمام فیلدها شامل sendImage
              setNewStyle({ 
                name: "", 
                promptPart: "", 
                colorCode: "#ffffff", 
                priceModifier: 0, 
                image: "", 
                sendImage: true 
              });
              fetchStyles();
          }
    } catch (err) {
        alert("خطا در ذخیره سازی");
    } finally {
        setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if(!confirm("این طرح حذف شود؟")) return;
    await fetch(`/api/admin/container-styles?id=${id}`, { method: "DELETE" });
    setStyles(prev => prev.filter(s => s.id !== id));
  };

  return (
    <div className="mt-4 p-5 bg-white rounded-2xl border border-gray-200 shadow-sm">
      <h4 className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
        <Palette className="w-4 h-4 text-purple-500" />
        مدیریت طرح‌ها و رنگ‌های این شکل
      </h4>
      
      {/* لیست طرح‌های فعلی */}
      <div className="grid grid-cols-1 gap-2 mb-4">
        {styles.map(style => (
          <div key={style.id} className="flex items-center justify-between bg-gray-50 p-3 rounded-xl border border-gray-100 group">
            <div className="flex items-center gap-3">
              {/* پیش نمایش تصویر یا رنگ */}
              <div className="w-10 h-10 rounded-lg overflow-hidden border border-gray-200 bg-white flex items-center justify-center">
                {style.image ? (
                    <img src={style.image} className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full" style={{ backgroundColor: style.colorCode }}></div>
                )}
              </div>
              <div>
                <div className="font-bold text-xs text-gray-800">{style.name}</div>
                <div className="text-[10px] text-gray-400">+{style.priceModifier.toLocaleString()} تومان</div>
              </div>
            </div>
            <button 
                onClick={() => handleDelete(style.id)}
                className="p-2 text-gray-300 hover:text-red-500 transition-colors"
            >
                <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* فرم افزودن طرح جدید */}
      {!isAdding ? (
        <button 
            onClick={() => setIsAdding(true)} 
            className="w-full py-2 border-2 border-dashed border-gray-200 rounded-xl text-xs text-gray-500 hover:border-primary hover:text-primary transition-all flex items-center justify-center gap-2"
        >
            <Plus className="w-4 h-4" /> افزودن طرح/رنگ جدید
        </button>
      ) : (
        <div className="bg-purple-50/50 p-4 rounded-xl border border-purple-100 animate-in zoom-in-95 duration-200">
          <div className="grid grid-cols-2 gap-3 mb-3">
            <input 
                placeholder="نام (مثلا: چوبی)" 
                className="p-2 rounded-lg border text-xs outline-none focus:ring-1 focus:ring-purple-400" 
                value={newStyle.name} 
                onChange={e => setNewStyle({...newStyle, name: e.target.value})} 
            />
            <input 
                type="number" 
                placeholder="قیمت اضافه" 
                className="p-2 rounded-lg border text-xs ltr" 
                value={newStyle.priceModifier} 
                onChange={e => setNewStyle({...newStyle, priceModifier: Number(e.target.value)})} 
            />
          </div>

          <textarea 
            placeholder="توضیح برای هوش مصنوعی (پرامپت)" 
            className="w-full p-2 rounded-lg border text-xs mb-3 outline-none focus:ring-1 focus:ring-purple-400 h-16"
            value={newStyle.promptPart}
            onChange={e => setNewStyle({...newStyle, promptPart: e.target.value})}
          />

          <div className="flex items-center gap-4 mb-4">
            {/* آپلود تصویر طرح */}
            <div className="flex-1">
                <label className="flex items-center gap-2 p-2 bg-white border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                    <Upload className="w-4 h-4 text-purple-500" />
                    <span className="text-[10px] text-gray-600 truncate">
                        {newStyle.image ? "تصویر انتخاب شد" : "آپلود تصویر الگو"}
                    </span>
                    <input type="file" className="hidden" onChange={handleUpload} accept="image/*" />
                </label>
            </div>
            {/* انتخاب رنگ */}
            <div className="flex items-center gap-2">
                <span className="text-[10px] text-gray-500">رنگ:</span>
                <input 
                    type="color" 
                    className="w-8 h-8 rounded cursor-pointer border-none" 
                    value={newStyle.colorCode} 
                    onChange={e => setNewStyle({...newStyle, colorCode: e.target.value})} 
                />
            </div>
          </div>
          	{/* *** اضافه شدن چک‌باکس ارسال به هوش مصنوعی *** */}
              <div className="flex items-center gap-2 mb-4 bg-white p-2 rounded-lg border border-purple-100">
                <input 
                    type="checkbox" 
                    id="sendImageCheck"
                    checked={newStyle.sendImage} 
                    onChange={e => setNewStyle({...newStyle, sendImage: e.target.checked})} 
                    className="w-4 h-4 accent-purple-600"
                />
                <label htmlFor="sendImageCheck" className="text-[10px] font-bold text-purple-700 cursor-pointer">
                    ارسال این تصویر به عنوان الگو به هوش مصنوعی
                </label>
              </div>

          {/* نمایش پیش‌نمایش تصویر آپلود شده */}
          {newStyle.image && (
              <div className="mb-3 relative w-16 h-16 rounded-lg overflow-hidden border-2 border-purple-200">
                  <img src={newStyle.image} className="w-full h-full object-cover" />
                  <button 
                    onClick={() => setNewStyle({...newStyle, image: ""})}
                    className="absolute top-0 right-0 bg-red-500 text-white rounded-bl-lg p-0.5"
                  >
                      <X className="w-3 h-3" />
                  </button>
              </div>
          )}

          <div className="flex justify-end gap-2">
            <button onClick={() => setIsAdding(false)} className="px-3 py-1.5 text-xs text-gray-500 hover:bg-gray-100 rounded-lg">لغو</button>
            <button 
                onClick={handleAdd} 
                disabled={saving}
                className="bg-purple-600 text-white px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-purple-700 flex items-center gap-2 disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
              ثبت طرح
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// کامپوننت X برای دکمه حذف تصویر پیش‌نمایش
function X({className}: {className?: string}) {
    return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>;
}