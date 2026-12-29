"use client";

import { useEffect, useState } from "react";
import { Loader2, Save, Settings, Key, Terminal, RefreshCw, Copy, Video, Upload, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";

interface Setting {
  id: number;
  key: string;
  value: string;
  description: string | null;
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Setting[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [lastPrompt, setLastPrompt] = useState("");
  const [refreshingPrompt, setRefreshingPrompt] = useState(false);
  
  // استیت مخصوص ویدئو
  const [videoUrl, setVideoUrl] = useState("");
  const [uploadingVideo, setUploadingVideo] = useState(false);

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/admin/settings", { cache: 'no-store' });
      const data = await res.json();
      setSettings(data);
      
      const promptSetting = data.find((s: Setting) => s.key === 'debug_last_prompt');
      if (promptSetting) setLastPrompt(promptSetting.value);

      const videoSetting = data.find((s: Setting) => s.key === 'homepage_video_url');
      if (videoSetting) setVideoUrl(videoSetting.value);
      
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshingPrompt(false);
    }
  };

  useEffect(() => { fetchSettings(); }, []);

  const handleSave = async (key: string, value: string) => {
    setSavingKey(key);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value }),
      });
      if (res.ok) toast.success("تنظیمات ذخیره شد");
    } catch {
      toast.error("خطا در ذخیره");
    } finally {
      setSavingKey(null);
    }
  };

  // آپلود ویدئو
  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingVideo(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (data.url) {
        setVideoUrl(data.url);
        // بلافاصله در دیتابیس هم ذخیره کن
        await fetch("/api/admin/settings", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ key: 'homepage_video_url', value: data.url }),
        });
        toast.success("ویدئو آپلود و تنظیم شد.");
      }
    } catch {
      toast.error("خطا در آپلود ویدئو");
    } finally {
      setUploadingVideo(false);
    }
  };

  if (loading) return <div className="p-20 flex justify-center"><Loader2 className="animate-spin w-10 h-10 text-primary" /></div>;

  const formSettings = settings.filter(s => s.key !== 'debug_last_prompt' && s.key !== 'homepage_video_url');

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-12 font-sans" dir="rtl">
      <div className="max-w-4xl mx-auto space-y-8">
        
        <div className="bg-gray-900 text-white p-8 rounded-3xl shadow-xl flex items-center gap-4">
          <div className="p-3 bg-white/10 rounded-xl">
            <Settings className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">پنل مدیریت تنظیمات</h1>
            <p className="text-gray-400 text-sm mt-1">مدیریت کلیدها، ویدئو و پرامپت‌ها</p>
          </div>
        </div>

        {/* بخش مدیریت ویدئو صفحه اصلی */}
        <div className="bg-white p-6 rounded-3xl shadow-md border-2 border-purple-100">
            <div className="flex items-center gap-2 text-purple-800 mb-6">
                <Video className="w-6 h-6" />
                <h2 className="text-lg font-bold">ویدئو آموزشی صفحه اصلی</h2>
            </div>

            <div className="flex flex-col md:flex-row gap-6 items-start">
                <div className="w-full md:w-64 aspect-video bg-gray-100 rounded-2xl overflow-hidden border-2 border-dashed border-gray-300 flex items-center justify-center relative">
                    {videoUrl ? (
                        <video src={videoUrl} className="w-full h-full object-cover" controls />
                    ) : (
                        <div className="text-center p-4">
                            <Video className="w-8 h-8 mx-auto text-gray-300 mb-2" />
                            <span className="text-xs text-gray-400">ویدئویی وجود ندارد</span>
                        </div>
                    )}
                    {uploadingVideo && <div className="absolute inset-0 bg-black/50 flex items-center justify-center"><Loader2 className="animate-spin text-white" /></div>}
                </div>

                <div className="flex-1 space-y-4">
                    <p className="text-sm text-gray-600">این ویدئو در باکس میانی صفحه اول برای راهنمایی کاربران نمایش داده می‌شود.</p>
                    <label className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-xl font-bold cursor-pointer hover:bg-purple-700 transition-all">
                        <Upload className="w-5 h-5" />
                        آپلود ویدئو جدید (MP4)
                        <input type="file" className="hidden" accept="video/mp4" onChange={handleVideoUpload} />
                    </label>
                    {videoUrl && (
                        <div className="flex items-center gap-2 text-xs text-green-600 font-mono dir-ltr">
                            <CheckCircle className="w-4 h-4" />
                            {videoUrl}
                        </div>
                    )}
                </div>
            </div>
        </div>

        {/* بخش دیباگر پرامپت */}
        <div className="bg-white p-6 rounded-3xl shadow-md border-2 border-blue-100">
            <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2 text-blue-800">
                    <Terminal className="w-6 h-6" />
                    <h2 className="text-lg font-bold">آخرین پرامپت تولید شده (Debug)</h2>
                </div>
                <button onClick={() => { setRefreshingPrompt(true); fetchSettings(); }} className="p-2 bg-blue-50 text-blue-600 rounded-lg"><RefreshCw className={refreshingPrompt ? "animate-spin" : ""} /></button>
            </div>
            <div className="relative">
                <textarea readOnly className="w-full bg-gray-900 text-green-400 font-mono text-sm p-4 rounded-xl h-32 ltr text-left outline-none" value={lastPrompt} />
            </div>
        </div>

        {/* سایر تنظیمات */}
        <div className="space-y-6">
          {formSettings.map((setting) => (
            <div key={setting.id} className="bg-white p-6 rounded-2xl border border-gray-200">
              <div className="flex justify-between items-start mb-4">
                <label className="font-bold text-gray-800 dir-ltr">{setting.key}</label>
                <span className="text-xs bg-gray-100 p-1 rounded">{setting.description}</span>
              </div>
              <div className="flex flex-col md:flex-row gap-4">
                <textarea
                  className="flex-1 p-4 border border-gray-300 rounded-xl font-mono text-sm bg-gray-50 ltr text-left"
                  value={setting.value}
                  onChange={(e) => setSettings(prev => prev.map(s => s.key === setting.key ? { ...s, value: e.target.value } : s))}
                  rows={2}
                />
                <button onClick={() => handleSave(setting.key, setting.value)} className="bg-gray-900 text-white px-6 py-3 rounded-xl hover:bg-primary transition-all">ذخیره</button>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}