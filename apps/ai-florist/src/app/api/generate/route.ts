import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { createImageGeneratorProvider } from "@/lib/image-providers";
import { storeGeneratedImage } from "@/lib/storage/image-storage";

export const dynamic = "force-dynamic";
const prisma = new PrismaClient();
const MAX_ATTEMPTS_PER_SESSION = 3;

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const isAdmin = req.cookies.get("admin_session")?.value === "active";
    if (!session?.user && !isAdmin) {
      return NextResponse.json(
        { success: false, error: "لطفاً وارد حساب کاربری شوید." },
        { status: 401 }
      );
    }

    // @ts-ignore
    const userId = session?.user?.id ? Number(session.user.id) : null;
    if (userId) {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) {
        return NextResponse.json(
          { success: false, error: "کاربر یافت نشد." },
          { status: 404 }
        );
      }
    }

    const body = await req.json();
    const {
      prompt: userPrompt,
      negativePrompt,
      params,
      sessionId: rawSessionId,
      width,
      height,
    } = body;

    if (!userPrompt || typeof userPrompt !== "string") {
      return NextResponse.json(
        { success: false, error: "پرامپت تصویر ارسال نشده است." },
        { status: 400 }
      );
    }

    const sessionId =
      typeof rawSessionId === "string" && rawSessionId.trim().length > 0
        ? rawSessionId.trim()
        : crypto.randomUUID();

    // بررسی سقف ۳ تصویر برای این سشن طراحی
    const existingImages = await prisma.generatedDesignImage.findMany({
      where: { sessionId, ...(userId ? { userId } : {}) },
      orderBy: { attemptNumber: "asc" },
      select: {
        id: true,
        imageUrl: true,
        attemptNumber: true,
        isSelected: true,
        seed: true,
        modelName: true,
        createdAt: true,
      },
    });

    if (existingImages.length >= MAX_ATTEMPTS_PER_SESSION) {
      return NextResponse.json(
        {
          success: false,
          error: `سقف تولید تصویر برای این طرح (${MAX_ATTEMPTS_PER_SESSION} تصویر) تکمیل شده است.`,
          images: existingImages,
          remainingAttempts: 0,
        },
        { status: 409 }
      );
    }

    // دریافت تنظیمات ورکر GPU / Provider
    const settings = await prisma.globalSettings.findMany({
      where: {
        key: {
          in: [
            "image_provider",
            "gpu_worker_url",
            "gpu_worker_api_key",
            "gpu_model_name",
            "nano_api_key",
            "google_api_key",
            "google_model_name",
          ],
        },
      },
    });

    const config = settings.reduce((acc, curr) => {
      acc[curr.key] = curr.value;
      return acc;
    }, {} as Record<string, string>);

    // آماده‌سازی تصویر الگو (Guide Image) در صورت فعال بودن روی استایل ظرف
    let guideImageBase64: string | null = null;
    if (params?.styleId && params.styleId !== "0") {
      const style = await prisma.containerStyle.findUnique({
        where: { id: Number(params.styleId) },
      });

      if (style?.image && style.sendImage) {
        try {
          const cleanImagePath = style.image.startsWith("/")
            ? style.image
            : `/${style.image}`;
          const filePath = path.join(process.cwd(), "public", cleanImagePath);
          const fileBuffer = await fs.readFile(filePath);
          guideImageBase64 = fileBuffer.toString("base64");
        } catch (err) {
          console.error("Error reading style guide image:", err);
        }
      }
    }

    // تولید تصویر از طریق آداپتور (پیش‌فرض: Colab T4 RealVisXL V4.0)
    const provider = createImageGeneratorProvider(config);
    const generation = await provider.generateImage({
      prompt: userPrompt,
      negativePrompt: typeof negativePrompt === "string" ? negativePrompt : undefined,
      width: typeof width === "number" ? width : 896,
      height: typeof height === "number" ? height : 1152,
      steps: 28,
      guidanceScale: 5.5,
      guideImageBase64,
    });

    const attemptNumber = existingImages.length + 1;
    const imageId = crypto.randomUUID();
    const buffer = Buffer.from(generation.imageBase64, "base64");

    // ذخیره ابری (S3) یا محلی با شناسه یکتا و پوشه‌بندی سال/ماه شمسی
    const ext = generation.mimeType === "image/webp" ? "webp" : "png";
    const stored = await storeGeneratedImage(buffer, {
      imageId,
      sessionId,
      attemptNumber,
      ext,
    });

    const savedRecord = await prisma.generatedDesignImage.create({
      data: {
        id: imageId,
        sessionId,
        userId,
        attemptNumber,
        prompt: userPrompt,
        negativePrompt: negativePrompt || null,
        seed: generation.seed,
        modelName: generation.modelName,
        storageKey: stored.storageKey,
        imageUrl: stored.imageUrl,
        isSelected: existingImages.length === 0, // اولین تصویر به صورت پیش‌فرض انتخاب می‌شود
        details: params || {},
      },
      select: {
        id: true,
        imageUrl: true,
        attemptNumber: true,
        isSelected: true,
        seed: true,
        modelName: true,
        createdAt: true,
      },
    });

    const allImages = [...existingImages, savedRecord];

    return NextResponse.json({
      success: true,
      sessionId,
      provider: provider.name,
      storageDriver: stored.driver,
      generationTimeSec: generation.generationTimeSec,
      image: savedRecord,
      imageUrl: savedRecord.imageUrl,
      images: allImages,
      maxAttempts: MAX_ATTEMPTS_PER_SESSION,
      remainingAttempts: Math.max(0, MAX_ATTEMPTS_PER_SESSION - allImages.length),
    });
  } catch (error: any) {
    console.error("Gen Error:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "خطا در تولید تصویر" },
      { status: 500 }
    );
  }
}
