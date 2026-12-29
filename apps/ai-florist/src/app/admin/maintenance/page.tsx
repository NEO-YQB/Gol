"use client";

import { useEffect, useState } from "react";
import { Loader2, Trash2, Settings2, HardDrive, Calendar } from "lucide-react";
import toast from "react-hot-toast";

export default function MaintenancePage() {
  const [autoEnabled, setAutoEnabled] = useState(true);
  const [targetDate, setTargetDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [cleaning, setCleaning] = useState(false);

  // دریافت وضعیت سیستم خودکار
  useEffect(() => {
    fetch("/api/admin/settings", { cache: 'no-store' })
      .then(res => res.json())
      .then(data => {
        const setting = data.find((s: any) => s.key === 'auto_cleanup_enabled');
        if (setting) {
            setAutoEnabled(setting.value === 'true');
        } else {
            // اگر هنوز در دیتابیس نبود، فرض کن روشن است
            setAutoEnabled(true);
        }
        setLoading(false);
      });
  }, []);

  // تغییر وضعیت سیستم خودکار
  const toggleAutoCleanup = async () => {
    const newValue = !autoEnabled;
    setAutoEnabled(newValue);
    toast.promise(
      fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: 'auto_cleanup_enabled', value: newValue ? 'true' : 'false' })
      }),
      {
        loading: 'در حال ذخیره...',
        success: `سیستم خودکار ${newValue ? 'فعال' : 'غیرفعال'} شد.`,
        error: 'خطا در ذخیره تنظیمات'
      }
    );
  };

  // پاکسازی دستی
  const handleManualClean = async () => {
    if (!targetDate) return toast.error("لطفاً یک تاریخ انتخاب کنید.");
    if (!confirm(`آیا مطمئن هستید که می‌خواهید تمام تصاویر ساخته شده قبل از ${targetDate} را پاک کنید؟ (این عملیات غیرقابل بازگشت است)`)) return;

    setCleaning(true);
    const toastId = toast.loading("در حال پاکسازی فایل‌ها...");

    try {
      const res = await fetch("/api/admin/cleanup/manual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetDate })
      });
      const data = await res.json();

      if (data.success) {
        toast.success(`${data.deletedCount} فایل با موفقیت از روی سرور پاک شد!`, { id: toastId });
      } else {
        toast.error("خطا در پاکسازی", { id: toastId });
      }
    } catch (error) {
      toast.error("خطای شبکه", { id: toastId });
    } finally {
      setCleaning(false);
    }
  };

  if (loading) return <div className="p-20 text-center"><Loader2 className="animate-spin inline text-primary" /></div>;

  return (
    <div className="max-w-4xl mx-auto pb-20">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            <HardDrive className="w-8 h-8 text-primary" />
            سرویس و نگهداری سرور
        </h1>
        <p className="text-gray-500 mt-2">مدیریت فضای هارد دیسک و پاکسازی تصاویر قدیمی برای جلوگیری از کندی سرور.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* باکس 1: سیستم خودکار */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex flex-col">
            <div className="flex items-center gap-3 mb-6">
                <Settings2 className="w-6 h-6 text-blue-500" />
                <h2 className="text-xl font-bold text-gray-800">پاکسازی خودکار (Cron)</h2>
            </div>
            <p className="text-sm text-gray-600 mb-8 leading-relaxed">
                در صورت فعال بودن، سرور به صورت خودکار تصاویر پیش‌نویس (پرداخت نشده) که <strong>بیشتر از ۴۸ ساعت</strong> از تولید آن‌ها گذشته است را پاک می‌کند تا فضای هارد اشغال نشود.
            </p>
            
            <div className="mt-auto flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-200">
                <span className="font-bold text-gray-700">وضعیت سیستم:</span>
                <button 
                    onClick={toggleAutoCleanup}
                    className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${autoEnabled ? 'bg-green-500' : 'bg-gray-300'}`}
                >
                    <span className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${autoEnabled ? '-translate-x-1' : '-translate-x-7'}`} />
                </button>
            </div>
        </div>

        {/* باکس 2: پاکسازی دستی */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-red-100 flex flex-col">
            <div className="flex items-center gap-3 mb-6">
                <Trash2 className="w-6 h-6 text-red-500" />
                <h2 className="text-xl font-bold text-gray-800">پاکسازی دستی</h2>
            </div>
            <p className="text-sm text-gray-600 mb-6 leading-relaxed">
                با انتخاب یک تاریخ، سیستم تمام تصاویر تولید شده <strong>قبل از آن تاریخ</strong> (حتی تا آخرین ساعت آن روز) را به صورت دائمی از روی هارد سرور پاک می‌کند.
            </p>

            <div className="mt-auto space-y-4">
                <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <input 
                        type="date" 
                        value={targetDate}
                        onChange={e => setTargetDate(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-400 outline-none"
                    />
                </div>
                <button 
                    onClick={handleManualClean}
                    disabled={cleaning || !targetDate}
                    className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-3 rounded-xl shadow-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                    {cleaning ? <Loader2 className="animate-spin w-5 h-5" /> : <Trash2 className="w-5 h-5" />}
                    شروع پاکسازی هارد
                </button>
            </div>
        </div>

      </div>
    </div>
  );
}