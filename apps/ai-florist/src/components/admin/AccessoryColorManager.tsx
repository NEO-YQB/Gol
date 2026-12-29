"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, Palette, Loader2 } from "lucide-react";

interface Color {
  id: number;
  name: string;
  hexCode: string;
  promptPart: string;
}

export default function AccessoryColorManager({ accessoryId }: { accessoryId: number }) {
  const [colors, setColors] = useState<Color[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  
  const [newColor, setNewColor] = useState({
    name: "",
    hexCode: "#ffd700",
    promptPart: ""
  });

  const fetchColors = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/accessory-colors?accessoryId=${accessoryId}`);
      setColors(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (accessoryId) fetchColors();
  }, [accessoryId]);

  const handleAdd = async () => {
    await fetch("/api/admin/accessory-colors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...newColor, accessoryId }),
    });
    setIsAdding(false);
    setNewColor({ name: "", hexCode: "#ffd700", promptPart: "" });
    fetchColors();
  };

  const handleDelete = async (id: number) => {
    if (!confirm("حذف شود؟")) return;
    await fetch(`/api/admin/accessory-colors?id=${id}`, { method: "DELETE" });
    setColors(prev => prev.filter(c => c.id !== id));
  };

  return (
    <div className="bg-white border border-gray-200 rounded-3xl p-6 mt-8 shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          <Palette className="w-5 h-5 text-purple-500" />
          رنگ‌بندی
        </h2>
      </div>

      <div className="flex flex-wrap gap-4">
        {loading ? <Loader2 className="animate-spin" /> : colors.map(color => (
          <div key={color.id} className="flex items-center gap-3 bg-gray-50 p-3 rounded-xl border border-gray-200">
            <div 
              className="w-8 h-8 rounded-full border border-gray-300 shadow-sm" 
              style={{ backgroundColor: color.hexCode }} 
            />
            <div>
              <div className="font-bold text-sm">{color.name}</div>
              <div className="text-xs text-gray-400">{color.promptPart}</div>
            </div>
            <button onClick={() => handleDelete(color.id)} className="text-red-400 hover:text-red-600 mr-2">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}

        {!isAdding ? (
          <button 
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 px-4 py-3 bg-gray-900 text-white rounded-xl hover:bg-gray-800 text-sm font-bold"
          >
            <Plus className="w-4 h-4" /> افزودن رنگ
          </button>
        ) : (
          <div className="flex flex-col gap-2 p-4 bg-purple-50 rounded-xl border border-purple-100 animate-in fade-in">
            <input 
              placeholder="نام رنگ (مثلا: طلایی)" 
              className="p-2 rounded border text-sm"
              value={newColor.name}
              onChange={e => setNewColor({...newColor, name: e.target.value})}
            />
            <div className="flex gap-2">
                <input 
                type="color"
                className="h-9 w-12 rounded cursor-pointer border"
                value={newColor.hexCode}
                onChange={e => setNewColor({...newColor, hexCode: e.target.value})}
                />
                <input 
                placeholder="Prompt (ex: gold)" 
                className="p-2 rounded border text-sm flex-1 text-left"
                dir="ltr"
                value={newColor.promptPart}
                onChange={e => setNewColor({...newColor, promptPart: e.target.value})}
                />
            </div>
            <div className="flex gap-2 mt-2">
                <button onClick={handleAdd} className="bg-green-600 text-white px-3 py-1 rounded text-xs">ثبت</button>
                <button onClick={() => setIsAdding(false)} className="text-gray-500 text-xs">لغو</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}