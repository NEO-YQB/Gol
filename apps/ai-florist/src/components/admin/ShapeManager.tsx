"use client";
import { useState, useEffect } from "react";
import { Plus, Trash2, Shapes, ChevronDown, ChevronUp } from "lucide-react";
import StyleManager from "./StyleManager";

export default function ShapeManager({ sizeId }: { sizeId: number }) {
  const [shapes, setShapes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [newShape, setNewShape] = useState({ name: "", promptPart: "" });
  const [expandedShape, setExpandedShape] = useState<number | null>(null);

  const fetchShapes = async () => {
    // نیاز به آپدیت API شکل‌ها داریم
    const res = await fetch(`/api/admin/shapes?sizeId=${sizeId}`);
    setShapes(await res.json());
    setLoading(false);
  };

  useEffect(() => { if (sizeId) fetchShapes(); }, [sizeId]);

  const handleAdd = async () => {
    await fetch("/api/admin/shapes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...newShape, sizeId, sendImage: true })
    });
    setIsAdding(false);
    setNewShape({ name: "", promptPart: "" });
    fetchShapes();
  };

  const handleDelete = async (id: number) => {
    if(!confirm("با حذف شکل، تمام استایل‌های آن هم حذف می‌شوند. ادامه؟")) return;
    await fetch(`/api/admin/shapes?id=${id}`, { method: "DELETE" });
    setShapes(prev => prev.filter(s => s.id !== id));
  };

  return (
    <div className="mt-4 border-t border-gray-200 pt-4">
      <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2 text-sm">
        <Shapes className="w-4 h-4 text-blue-500" />
        اشکال این سایز (مربع، دایره...)
      </h3>

      <div className="space-y-4">
        {shapes.map(shape => (
          <div key={shape.id} className="border border-gray-200 rounded-xl bg-gray-50 overflow-hidden">
            <div className="flex items-center justify-between p-3">
              <span className="font-bold text-sm text-gray-800">{shape.name}</span>
              <div className="flex items-center gap-2">
                <button 
                    onClick={() => setExpandedShape(expandedShape === shape.id ? null : shape.id)}
                    className="text-xs bg-white border px-2 py-1 rounded hover:bg-gray-50 flex items-center gap-1"
                >
                    {expandedShape === shape.id ? <ChevronUp className="w-3 h-3"/> : <ChevronDown className="w-3 h-3"/>}
                    مدیریت طرح‌ها
                </button>
                <button onClick={() => handleDelete(shape.id)}><Trash2 className="w-4 h-4 text-red-400" /></button>
              </div>
            </div>
            
            {/* نمایش استایل‌ها فقط وقتی باز شود */}
            {expandedShape === shape.id && (
                <div className="p-2 bg-gray-100 border-t border-gray-200">
                    <StyleManager shapeId={shape.id} />
                </div>
            )}
          </div>
        ))}
      </div>

      {!isAdding ? (
        <button onClick={() => setIsAdding(true)} className="mt-3 text-xs bg-blue-50 text-blue-600 px-3 py-1 rounded hover:bg-blue-100 font-bold flex items-center gap-1">
            <Plus className="w-3 h-3" /> افزودن شکل جدید
        </button>
      ) : (
        <div className="mt-3 flex gap-2 items-center bg-white p-2 rounded border">
            <input placeholder="نام (مربع)" className="p-1 border rounded text-xs" value={newShape.name} onChange={e => setNewShape({...newShape, name: e.target.value})} />
            <input placeholder="Prompt (square)" className="p-1 border rounded text-xs ltr text-left" value={newShape.promptPart} onChange={e => setNewShape({...newShape, promptPart: e.target.value})} />
            <button onClick={handleAdd} className="bg-blue-600 text-white px-2 py-1 rounded text-xs">ثبت</button>
            <button onClick={() => setIsAdding(false)} className="text-gray-400 text-xs">لغو</button>
        </div>
      )}
    </div>
  );
}