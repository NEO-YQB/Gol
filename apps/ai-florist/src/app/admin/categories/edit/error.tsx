"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Category Page Error:", error);
  }, [error]);

  return (
    <div className="p-10 text-center bg-red-50 border border-red-200 rounded-xl m-10">
      <h2 className="text-2xl font-bold text-red-700 mb-4">متاسفانه مشکلی پیش آمد!</h2>
      <p className="text-red-600 mb-6" dir="ltr">{error.message}</p>
      <button
        onClick={() => reset()}
        className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
      >
        تلاش مجدد
      </button>
    </div>
  );
}