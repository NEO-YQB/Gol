"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Loader2,
  Wand2,
  RefreshCcw,
  Send,
  Edit2,
  CheckCircle2,
  Clock,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";

interface GeneratedImageItem {
  id: string;
  imageUrl: string;
  attemptNumber: number;
  isSelected: boolean;
  seed?: string | null;
  modelName?: string | null;
}

const WAIT_MESSAGES = [
  "در حال انتخاب بهترین نور استودیو...",
  "در حال چیدمان گل‌های انتخابی شما...",
  "در حال افزودن جزئیات ظریف گلبرگ‌ها...",
  "تقریباً آماده است، چند لحظه دیگر...",
];

const MAX_ATTEMPTS = 3;

function Step11Content() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const params = {
    catId: searchParams.get("catId"),
    sizeId: searchParams.get("sizeId"),
    shapeId: searchParams.get("shapeId"),
    styleId: searchParams.get("styleId"),
    flowerId: searchParams.get("flowerId"),
    colorId: searchParams.get("colorId"),
    secFlowers: searchParams.get("secFlowers"),
    secColors: searchParams.get("secColors"),
    fillers: searchParams.get("fillers"),
    accId: searchParams.get("accId"),
    accColorId: searchParams.get("accColorId"),
  };

  const [sessionId] = useState(() =>
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  );

  const [summary, setSummary] = useState<any>(null);
  const [prompt, setPrompt] = useState("");
  const [negativePrompt, setNegativePrompt] = useState("");
  const [loadingSummary, setLoadingSummary] = useState(true);

  const [generating, setGenerating] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [images, setImages] = useState<GeneratedImageItem[]>([]);
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const [remainingAttempts, setRemainingAttempts] = useState(MAX_ATTEMPTS);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function initData() {
      try {
        const summaryRes = await fetch("/api/summary", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(params),
        });
        const summaryData = await summaryRes.json();
        setSummary(summaryData.details);
        setPrompt(summaryData.finalPrompt || "");
        setNegativePrompt(summaryData.negativePrompt || "");
      } catch (error) {
        console.error(error);
        toast.error("خطا در دریافت اطلاعات اولیه");
      } finally {
        setLoadingSummary(false);
      }
    }
    initData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // تایمر انتظار جذاب برای زمان ۱۵ تا ۲۰ ثانیه‌ای تولید تصویر
  useEffect(() => {
    if (!generating) {
      setElapsedSec(0);
      return;
    }
    const interval = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [generating]);

  const selectedImage =
    images.find((img) => img.id === selectedImageId) || images[0] || null;

  const waitMessageIndex = Math.min(
    WAIT_MESSAGES.length - 1,
    Math.floor(elapsedSec / 5)
  );

  const handleGenerate = async () => {
    if (remainingAttempts <= 0) {
      return toast.error(`شما به سقف ${MAX_ATTEMPTS} تصویر برای این طرح رسیده‌اید.`);
    }

    setGenerating(true);
    const toastId = toast.loading("هوش مصنوعی در حال ساخت تصویر شماست...");

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          negativePrompt,
          params,
          sessionId,
        }),
      });
      const data = await res.json();

      if (data.success && Array.isArray(data.images)) {
        setImages(data.images);
        setSelectedImageId(data.image?.id || data.images[data.images.length - 1]?.id);
        setRemainingAttempts(
          typeof data.remainingAttempts === "number"
            ? data.remainingAttempts
            : Math.max(0, MAX_ATTEMPTS - data.images.length)
        );
        toast.success("تصویر جدید با موفقیت ساخته شد!", { id: toastId });
      } else {
        if (Array.isArray(data.images)) setImages(data.images);
        if (typeof data.remainingAttempts === "number") {
          setRemainingAttempts(data.remainingAttempts);
        }
        toast.error(data.error || "خطا در تولید تصویر", { id: toastId });
      }
    } catch {
      toast.error("خطا در ارتباط با سرور", { id: toastId });
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmitForBids = async () => {
    if (!selectedImage) {
      return toast.error("لطفاً ابتدا حداقل یک تصویر بسازید.");
    }

    setSubmitting(true);
    const toastId = toast.loading("در حال ثبت طرح منتخب...");

    try {
      const res = await fetch("/api/designs/select", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          imageId: selectedImage.id,
        }),
      });

      const data = await res.json();
      if (data.success) {
        toast.success(
          "طرح شما ثبت شد! فروشندگان نزدیک تا ۱۰ دقیقه آینده قیمت پیشنهاد می‌دهند.",
          { id: toastId }
        );
        router.push("/dashboard");
      } else {
        toast.error(data.error || "خطا در ثبت طرح", { id: toastId });
      }
    } catch {
      toast.error("خطا در ارتباط با سرور", { id: toastId });
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingSummary) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <span className="text-gray-500">در حال آماده‌سازی خلاصه طراحی...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center w-full max-w-6xl mx-auto pb-24">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/60 backdrop-blur-md rounded-full text-sm font-bold text-nude-800 mb-4 border border-white shadow-sm">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
          مرحله آخر: ساخت تصویر و استعلام قیمت
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-nude-800 mb-2">
          طرح رویایی شما آماده است
        </h1>
      </motion.div>

      <div className="flex flex-col lg:flex-row gap-8 w-full px-4">
        {/* ستون راست: خلاصه انتخاب‌ها (بدون قیمت ثابت) */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex-1 bg-white/70 backdrop-blur-md border border-white rounded-3xl p-8 shadow-sm h-fit"
        >
          <div className="flex justify-between items-center mb-6 border-b border-gray-200 pb-4">
            <h3 className="text-xl font-bold text-gray-800">جزئیات طرح شما</h3>
            <Link
              href="/design/step-1"
              className="text-sm text-primary flex items-center gap-1 hover:underline"
            >
              <Edit2 className="w-4 h-4" /> ویرایش
            </Link>
          </div>

          <div className="space-y-4 text-gray-700 mb-6">
            <div className="flex justify-between">
              <span className="text-gray-500">محصول:</span>
              <span className="font-bold">{summary?.category}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">سایز:</span>
              <span className="font-bold">{summary?.size}</span>
            </div>
            {summary?.shape && (
              <div className="flex justify-between">
                <span className="text-gray-500">شکل:</span>
                <span className="font-bold">{summary?.shape}</span>
              </div>
            )}
            {summary?.style && (
              <div className="flex justify-between">
                <span className="text-gray-500">طرح ظرف:</span>
                <span className="font-bold">{summary?.style}</span>
              </div>
            )}

            <div className="border-t border-dashed border-gray-300 my-2"></div>

            <div className="flex justify-between">
              <span className="text-gray-500">گل اصلی:</span>
              <span className="font-bold text-primary">{summary?.mainFlower}</span>
            </div>

            {summary?.secondaryFlowers?.length > 0 && (
              <div className="flex flex-col gap-1 mt-2 bg-gray-50 p-3 rounded-lg border border-gray-100">
                <span className="text-gray-500 text-sm mb-1 block">گل‌های مکمل:</span>
                {summary.secondaryFlowers.map((f: string, i: number) => (
                  <div
                    key={i}
                    className="font-medium text-gray-800 flex items-center gap-2"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                    {f}
                  </div>
                ))}
              </div>
            )}

            {summary?.fillers?.length > 0 && (
              <div className="flex justify-between">
                <span className="text-gray-500">تزئینات سبز:</span>
                <span className="font-medium">{summary.fillers.join("، ")}</span>
              </div>
            )}

            {summary?.accessory && (
              <div className="flex justify-between">
                <span className="text-gray-500">لوازم جانبی:</span>
                <span className="font-bold text-pink-600">{summary.accessory}</span>
              </div>
            )}
          </div>

          <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 text-amber-900 space-y-2">
            <div className="flex items-center gap-2 font-bold">
              <Clock className="w-5 h-5" />
              <span>نحوه قیمت‌گذاری فروشندگان</span>
            </div>
            <p className="text-sm leading-relaxed text-amber-800">
              پس از انتخاب تصویر نهایی و ارسال طرح، فروشندگان نزدیک شما{" "}
              <strong>۱۰ دقیقه</strong> فرصت دارند قیمت پیشنهادی خود را به صورت
              مخفی ثبت کنند. در پایان این زمان، <strong>۳ قیمت پایین‌تر</strong>{" "}
              برای انتخاب شما نمایش داده می‌شود.
            </p>
          </div>
        </motion.div>

        {/* ستون چپ: پیش‌نمایش و گالری تا ۳ تصویر */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex-[1.5] flex flex-col items-center"
        >
          <div className="w-full aspect-[4/5] max-h-[600px] bg-white rounded-3xl overflow-hidden shadow-lg border-4 border-white relative flex items-center justify-center mb-4">
            {generating ? (
              <div className="text-center p-10 bg-gradient-to-br from-rose-50 via-white to-amber-50 w-full h-full flex flex-col items-center justify-center text-gray-700 gap-4">
                <div className="relative">
                  <Loader2 className="w-16 h-16 animate-spin text-primary" />
                  <Sparkles className="w-6 h-6 text-amber-500 absolute -top-1 -right-1 animate-pulse" />
                </div>
                <p className="text-lg font-bold">{WAIT_MESSAGES[waitMessageIndex]}</p>
                <div className="px-4 py-1.5 rounded-full bg-white shadow-sm border border-gray-100 text-sm font-mono">
                  {elapsedSec} ثانیه سپری شده (معمولاً ۱۵ تا ۲۰ ثانیه)
                </div>
              </div>
            ) : selectedImage ? (
              <img
                src={selectedImage.imageUrl}
                alt={`طرح تولیدشده شماره ${selectedImage.attemptNumber}`}
                className="w-full h-full object-cover animate-in fade-in duration-500"
              />
            ) : (
              <div className="text-center p-10 bg-gradient-to-br from-gray-50 to-gray-100 w-full h-full flex flex-col items-center justify-center text-gray-400">
                <Wand2 className="w-20 h-20 mb-4 opacity-20" />
                <p className="text-lg font-medium">هنوز تصویری ساخته نشده است</p>
                <p className="text-sm mt-2">
                  می‌توانید تا {MAX_ATTEMPTS} نمونه متفاوت بسازید و بهترین را انتخاب کنید
                </p>
              </div>
            )}
          </div>

          {/* گالری انتخاب بین تا ۳ تصویر */}
          {images.length > 0 && (
            <div className="w-full mb-5">
              <div className="flex items-center justify-between text-sm text-gray-600 mb-2 px-1">
                <span className="font-bold">نمونه‌های ساخته‌شده ({images.length} از {MAX_ATTEMPTS})</span>
                <span>تلاش باقی‌مانده: {remainingAttempts}</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {images.map((img) => {
                  const isActive = selectedImage?.id === img.id;
                  return (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setSelectedImageId(img.id)}
                      className={`relative aspect-[4/5] rounded-2xl overflow-hidden border-2 transition-all ${
                        isActive
                          ? "border-primary ring-2 ring-primary/30 scale-[1.02]"
                          : "border-white hover:border-gray-300 opacity-80 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={img.imageUrl}
                        alt={`نمونه ${img.attemptNumber}`}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-1.5 right-1.5 bg-black/60 text-white text-xs px-2 py-0.5 rounded-full">
                        نمونه {img.attemptNumber}
                      </span>
                      {isActive && (
                        <CheckCircle2 className="w-5 h-5 text-white bg-primary rounded-full absolute top-1.5 left-1.5 p-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {images.length === 0 ? (
            <button
              onClick={handleGenerate}
              disabled={generating}
              className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold text-xl shadow-xl hover:bg-primary transition-all duration-300 disabled:opacity-50"
            >
              {generating ? "در حال ساخت تصویر..." : "✨ ساخت تصویر نهایی (۱ از ۳)"}
            </button>
          ) : (
            <div className="flex flex-col sm:flex-row gap-3 w-full">
              <button
                onClick={handleGenerate}
                disabled={generating || remainingAttempts <= 0}
                className="flex-1 py-4 bg-white text-gray-800 border border-gray-300 rounded-2xl font-bold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <RefreshCcw className="w-5 h-5" />
                {remainingAttempts > 0
                  ? `ساخت نمونه جدید (${remainingAttempts} باقی‌مانده)`
                  : "سقف ۳ تصویر تکمیل شد"}
              </button>

              <button
                onClick={handleSubmitForBids}
                disabled={submitting || generating}
                className="flex-[1.5] py-4 bg-green-600 text-white rounded-2xl font-bold text-lg shadow-lg hover:bg-green-700 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {submitting ? (
                  <Loader2 className="animate-spin w-5 h-5" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
                انتخاب این طرح و ارسال برای استعلام قیمت
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

export default function Step11Page() {
  return (
    <Suspense fallback={<div className="p-10 text-center">در حال بارگذاری...</div>}>
      <Step11Content />
    </Suspense>
  );
}
