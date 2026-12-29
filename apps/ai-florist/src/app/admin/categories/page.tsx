"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { 
  Plus, 
  Edit, 
  Trash2, 
  Image as ImageIcon, 
  Loader2, 
  Search,
  MoreHorizontal
} from "lucide-react";

interface Category {
  id: number;
  name: string;
  image: string | null;
  basePrice: number;
  promptPart: string;
  isActive: boolean;
  _count?: { sizes: number };
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // دریافت اطلاعات
  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/admin/categories");
      const data = await res.json();
      setCategories(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // هندلر حذف
  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`آیا از حذف دسته‌بندی "${name}" اطمینان دارید؟\nاین عملیات غیرقابل بازگشت است.`)) return;

    setDeletingId(id);
    try {
      // توجه: API سمت سرور هنوز از [id] استفاده می‌کند که مشکلی ندارد
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        // حذف موفق: آپدیت لیست بدون رفرش صفحه
        setCategories((prev) => prev.filter((cat) => cat.id !== id));
      } else {
        alert("خطا در حذف آیتم. ممکن است سفارشاتی به این دسته متصل باشند.");
      }
    } catch (error) {
      alert("خطا در برقراری ارتباط با سرور");
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <Loader2 className="animate-spin w-10 h-10 text-primary" />
      <span className="text-gray-500 font-medium">در حال بارگذاری لیست...</span>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto pb-20">
      
      {/* هدر صفحه */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">مدیریت دسته‌بندی‌ها</h1>
          <p className="text-gray-500 mt-2">لیست محصولات پایه (مانند باکس، سبد و...) را مدیریت کنید.</p>
        </div>
        
        <Link 
          href="/admin/categories/edit?id=new" 
          className="bg-gray-900 hover:bg-primary text-white px-6 py-3 rounded-xl flex items-center gap-2 font-bold shadow-lg transition-all hover:-translate-y-1"
        >
          <Plus className="w-5 h-5" />
          افزودن دسته جدید
        </Link>
      </div>

      {/* لیست */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
        
        {/* جستجو (نمایشی) */}
        <div className="p-6 border-b border-gray-100 flex items-center gap-3">
          <Search className="w-5 h-5 text-gray-400" />
          <input 
            type="text" 
            placeholder="جستجو در دسته‌ها..." 
            className="w-full outline-none text-gray-700 placeholder-gray-400"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-gray-50 text-gray-500 text-sm font-medium">
              <tr>
                <th className="p-6 w-32">تصویر</th>
                <th className="p-6">نام دسته</th>
                <th className="p-6">قیمت پایه</th>
                <th className="p-6 hidden md:table-cell">پرامپت (AI)</th>
                <th className="p-6 text-center w-40">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-blue-50/50 transition-colors group">
                  
                  {/* تصویر */}
                  <td className="p-4">
                    <div className="w-20 h-20 rounded-2xl bg-gray-100 overflow-hidden border border-gray-200 shadow-sm relative group-hover:shadow-md transition-all">
                      {cat.image ? (
                        <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 gap-1">
                          <ImageIcon className="w-6 h-6" />
                          <span className="text-[10px]">بدون عکس</span>
                        </div>
                      )}
                    </div>
                  </td>

                  {/* نام */}
                  <td className="p-6">
                    <div className="font-bold text-gray-800 text-lg">{cat.name}</div>
                    <div className="text-xs text-gray-400 mt-1 font-mono">{cat.isActive ? 'فعال' : 'غیرفعال'}</div>
                  </td>

                  {/* قیمت */}
                  <td className="p-6">
                    <div className="font-bold text-gray-700 font-mono text-lg">
                      {cat.basePrice.toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-400">تومان</div>
                  </td>

                  {/* پرامپت */}
                  <td className="p-6 hidden md:table-cell max-w-xs">
                    <div className="truncate text-gray-500 text-sm font-mono dir-ltr text-left bg-gray-50 p-2 rounded-lg border border-gray-100">
                      {cat.promptPart}
                    </div>
                  </td>

                  {/* عملیات */}
                  <td className="p-6">
                    <div className="flex items-center justify-center gap-3 opacity-100 md:opacity-60 md:group-hover:opacity-100 transition-opacity">
                      {/* دکمه ویرایش */}
                      <Link
                        href={`/admin/categories/edit?id=${cat.id}`}
                        className="w-10 h-10 flex items-center justify-center bg-white border border-gray-200 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all shadow-sm"
                        title="ویرایش"
                      >
                        <Edit className="w-5 h-5" />
                      </Link>

                      {/* دکمه حذف */}
                      <button
                        onClick={() => handleDelete(cat.id, cat.name)}
                        disabled={deletingId === cat.id}
                        className="w-10 h-10 flex items-center justify-center bg-white border border-gray-200 text-red-500 rounded-xl hover:bg-red-500 hover:text-white hover:border-red-500 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        title="حذف"
                      >
                        {deletingId === cat.id ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <Trash2 className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>

          {/* حالت خالی */}
          {categories.length === 0 && (
            <div className="p-16 text-center flex flex-col items-center gap-4">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center text-gray-400">
                <MoreHorizontal className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold text-gray-700">هنوز دسته‌بندی ایجاد نشده</h3>
              <p className="text-gray-500">برای شروع کار، روی دکمه "افزودن دسته جدید" کلیک کنید.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}