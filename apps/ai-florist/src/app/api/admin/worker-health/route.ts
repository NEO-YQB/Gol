import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { createImageGeneratorProvider } from "@/lib/image-providers";

export const dynamic = "force-dynamic";
const prisma = new PrismaClient();

export async function GET() {
  try {
    const settings = await prisma.globalSettings.findMany({
      where: {
        key: {
          in: [
            "image_provider",
            "gpu_worker_url",
            "gpu_worker_api_key",
            "gpu_model_name",
            "google_api_key",
            "nano_api_key",
            "google_model_name",
          ],
        },
      },
    });

    const config = settings.reduce((acc, curr) => {
      acc[curr.key] = curr.value;
      return acc;
    }, {} as Record<string, string>);

    const provider = createImageGeneratorProvider(config);
    const health = await provider.checkHealth();

    return NextResponse.json(health, { status: health.ok ? 200 : 503 });
  } catch (error: any) {
    return NextResponse.json(
      { ok: false, error: error?.message || "خطا در بررسی سلامت ورکر" },
      { status: 500 }
    );
  }
}
