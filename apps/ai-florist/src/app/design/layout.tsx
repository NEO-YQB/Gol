"use client";

import Link from "next/link";
import { Sparkles, Home, LogOut, Coins, Plus, LayoutDashboard } from "lucide-react";
import { useSession, signOut } from "next-auth/react";
import { useEffect, useState } from "react";

export default function DesignLayout({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const [credits, setCredits] = useState<number | null>(null);
  const [isCreditEnabled, setIsCreditEnabled] = useState(true); // پیش‌فرض روشن

  useEffect(() => {
    if (session) {
      fetch("/api/user/credits")
        .then((res) => res.json())
        .then((data) => {
          if (data.credits !== undefined) setCredits(data.credits);
          if (data.isEnabled !== undefined) setIsCreditEnabled(data.isEnabled);
        })
        .catch((err) => console.error("Error fetching credits:", err));
    }
  }, [session]);

  return (
    <div className="min-h-screen bg-[#F0EBE0] text-[#5C5446] flex flex-col font-sans dir-rtl">
      <header className="fixed top-0 left-0 right-0 z-50 px-4 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center bg-white/40 backdrop-blur-md border border-white/50 rounded-2xl px-5 py-3 shadow-sm">
          
          {/* بخش لوگو و دکمه خانه */}
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2 text-primary font-bold">
              <Sparkles className="w-5 h-5" />
              <span>Golify AI</span>
            </Link>

            <Link 
              href="/" 
              className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-primary transition-colors bg-white/50 px-3 py-1.5 rounded-xl border border-white/20"
            >
              <Home className="w-4 h-4" />
              <span className="hidden md:inline">خانه</span>
            </Link>
          </div>
          
          <div className="flex items-center gap-3">
            
            {/* دکمه خرید اشتراک (فقط اگر سیستم اعتباری فعال باشد) */}
            {isCreditEnabled && (
              <Link 
                href="/pricing"
                className="hidden md:flex items-center gap-1 bg-white text-gray-700 px-3 py-1.5 rounded-full text-sm font-bold border border-gray-200 hover:border-primary hover:text-primary transition-colors shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>خرید اشتراک</span>
              </Link>
            )}
            
            {/* نمایش اعتبار کاربر لاگین شده */}
            {session && (
              <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm font-bold border shadow-inner ${
                isCreditEnabled 
                ? "bg-yellow-100 text-yellow-700 border-yellow-200" 
                : "bg-green-100 text-green-700 border-green-200"
              }`}>
                {isCreditEnabled ? (
                  <>
                    <Coins className="w-4 h-4" />
                    <span>{credits !== null ? credits : '...'}</span>
                  </>
                ) : (
                  <span>∞ نامحدود</span>
                )}
              </div>
            )}

            {/* بخش اطلاعات کاربر و دکمه خروج */}
            {session ? (
              <div className="flex items-center gap-3 border-r border-gray-300 pr-3 mr-1">
                <Link 
                  href="/dashboard" 
                  className="flex items-center gap-1 text-sm font-bold text-gray-700 hover:text-primary transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span className="hidden md:inline">داشبورد من</span>
                </Link>

                <div className="hidden lg:flex flex-col text-left items-end">
                  <span className="text-xs font-bold text-gray-800 leading-none">{session.user?.name}</span>
                </div>

                <button 
                  onClick={() => signOut({ callbackUrl: '/' })}
                  className="bg-red-50 text-red-500 p-2 rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-sm"
                  title="خروج از حساب"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <a 
                href="https://golify.shop/?ai_auth=init"
                className="bg-gray-900 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-primary transition-colors shadow-lg shadow-primary/20"
              >
                ورود / عضویت
              </a>
            )}
          </div>
        </div>
      </header>

      <div className="h-24"></div>
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 pb-10">
        {children}
      </main>
    </div>
  );
}