"use client";

import { useEffect, useState } from "react";
import { Search, Edit, Save, Calendar } from "lucide-react";

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  // دیتای موقت برای ویرایش
  const [editData, setEditData] = useState({ credits: 0, expiryDate: "" });

  useEffect(() => {
    fetch("/api/admin/users").then(res => res.json()).then(data => { setUsers(data); setLoading(false); });
  }, []);

  const startEdit = (user: any) => {
    setEditingId(user.id);
    // تبدیل تاریخ به فرمت input date (YYYY-MM-DD)
    const dateStr = user.creditExpiry ? new Date(user.creditExpiry).toISOString().split('T')[0] : "";
    setEditData({ credits: user.credits, expiryDate: dateStr });
  };

  const saveEdit = async (userId: number) => {
    await fetch("/api/admin/users", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, ...editData })
    });
    setEditingId(null);
    // ریلود
    fetch("/api/admin/users").then(res => res.json()).then(setUsers);
  };

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">مدیریت کاربران و اعتبار</h1>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-right">
          <thead className="bg-gray-50 text-gray-500 text-sm">
            <tr>
              <th className="p-6">شناسه (WP)</th>
              <th className="p-6">نام کاربر</th>
              <th className="p-6">ایمیل / موبایل</th>
              <th className="p-6">اعتبار باقی‌مانده</th>
              <th className="p-6">تاریخ انقضا</th>
              <th className="p-6 text-center">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map(user => (
              <tr key={user.id} className="hover:bg-gray-50">
                <td className="p-6 text-gray-400">#{user.wpId}</td>
                <td className="p-6 font-bold">{user.name || "ناشناس"}</td>
                <td className="p-6 text-sm">{user.email}</td>
                
                {/* بخش ویرایش اعتبار */}
                <td className="p-6">
                  {editingId === user.id ? (
                    <input 
                      type="number" 
                      className="w-20 p-2 border rounded text-center" 
                      value={editData.credits} 
                      onChange={e => setEditData({...editData, credits: Number(e.target.value)})}
                    />
                  ) : (
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${user.credits > 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                      {user.credits} عدد
                    </span>
                  )}
                </td>

                {/* بخش ویرایش تاریخ */}
                <td className="p-6 text-sm">
                  {editingId === user.id ? (
                    <input 
                      type="date" 
                      className="p-2 border rounded"
                      value={editData.expiryDate}
                      onChange={e => setEditData({...editData, expiryDate: e.target.value})}
                    />
                  ) : (
                    user.creditExpiry 
                      ? new Date(user.creditExpiry).toLocaleDateString('fa-IR') 
                      : <span className="text-gray-400">نامحدود</span>
                  )}
                </td>

                <td className="p-6 text-center">
                  {editingId === user.id ? (
                    <button onClick={() => saveEdit(user.id)} className="text-green-600 font-bold text-sm bg-green-50 px-3 py-2 rounded-lg">ذخیره</button>
                  ) : (
                    <button onClick={() => startEdit(user)} className="text-blue-600 hover:bg-blue-50 p-2 rounded-lg">
                        <Edit className="w-5 h-5" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}