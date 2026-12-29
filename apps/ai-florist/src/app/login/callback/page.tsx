"use client";

import { useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Loader2 } from "lucide-react";

// کامپوننت داخلی که از searchParams استفاده می‌کند
function CallbackContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");

  useEffect(() => {
    if (token) {
      signIn("wordpress-sso", {
        token: token,
        redirect: false,
      }).then((result) => {
        if (result?.ok) {
          window.location.href = "/";
        } else {
          alert("خطا در ورود. لطفاً مجدد تلاش کنید.");
          window.location.href = "https://golify.shop";
        }
      });
    } else {
      router.push("/");
    }
  }, [token, router]);

  return (
    <div className="h-screen flex flex-col items-center justify-center bg-gray-50 text-gray-800">
      <Loader2 className="w-12 h-12 animate-spin mb-4 text-primary" />
      <h2 className="text-xl font-bold">در حال ورود به سیستم...</h2>
      <p className="text-gray-500 mt-2">لطفاً چند لحظه صبر کنید</p>
    </div>
  );
}

// کامپوننت اصلی که با Suspense محافظت شده است
export default function SSOCallbackPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Loading...</div>}>
      <CallbackContent />
    </Suspense>
  );
}