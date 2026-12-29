"use client";

import { useEffect } from "react";

export default function LoginPage() {
  useEffect(() => {
    // هدایت خودکار به لاگین وردپرس
    window.location.href = "https://golify.shop/?ai_auth=init";
  }, []);

  return (
    <div className="flex h-screen items-center justify-center bg-gray-100">
      <p>در حال انتقال به صفحه ورود...</p>
    </div>
  );
}