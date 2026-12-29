"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Package, 
  Flower, 
  Shapes, 
  Gift, 
  Settings, 
  Sprout,
  LogOut,
  Users,
  CreditCard,
  Menu,
  ShoppingCart,
  HardDrive
} from "lucide-react";
import { useState } from "react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // لیست منوها
  const menuItems = [
    { name: "داشبورد", href: "/admin/dashboard", icon: LayoutDashboard },
    { name: "مدیریت محصولات", href: "/admin/categories", icon: Package },
    { name: "گل‌ها و رنگ‌ها", href: "/admin/flowers", icon: Flower },
    { name: "تزئینات گیاهی", href: "/admin/fillers", icon: Sprout },
    { name: "لوازم جانبی", href: "/admin/accessories", icon: Gift },
    { name: "مدیریت کاربران", href: "/admin/users", icon: Users },
    { name: "پکیج‌های اشتراک", href: "/admin/packages", icon: CreditCard },
    { name: "تنظیمات سیستم", href: "/admin/settings", icon: Settings },
    { name: "طراحی‌ها و سفارشات", href: "/admin/orders", icon: ShoppingCart },
    { name: "سرویس و نگهداری", href: "/admin/maintenance", icon: HardDrive },
  ];

  // تابع خروج (پاک کردن کوکی)
  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/admin/login";
  };

  // اگر در صفحه لاگین هستیم، منو را نشان نده
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-gray-100 flex" dir="rtl">
      
      {/* سایدبار (دسکتاپ) */}
      <aside className={`fixed inset-y-0 right-0 z-50 w-64 bg-gray-900 text-white transform transition-transform duration-300 md:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="p-6 border-b border-gray-800">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <span className="text-primary">Golify</span> Admin
          </h2>
        </div>
        
        <nav className="p-4 space-y-2">
          {menuItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  isActive 
                    ? "bg-primary text-white shadow-lg shadow-primary/20" 
                    : "text-gray-400 hover:bg-gray-800 hover:text-white"
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.name}</span>
              </Link>
            );
          })}
          
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all mt-8"
          >
            <LogOut className="w-5 h-5" />
            <span>خروج</span>
          </button>
        </nav>
      </aside>

      {/* دکمه منو موبایل */}
      <div className="md:hidden fixed top-4 right-4 z-50">
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 bg-gray-900 text-white rounded-lg shadow-lg"
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* محتوای اصلی صفحات */}
      <main className="flex-1 md:mr-64 p-6 md:p-10 transition-all">
        {children}
      </main>

    </div>
  );
}