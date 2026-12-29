import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const defaults = [
    {
      key: "image_provider",
      value: "colab",
      description: "سرویس تولید تصویر: colab یا gemini",
    },
    {
      key: "gpu_worker_url",
      value: "",
      description: "آدرس HTTPS تونل ورکر Colab T4 (مثال: https://xxx.trycloudflare.com)",
    },
    {
      key: "gpu_worker_api_key",
      value: "",
      description: "کلید X-API-Key چاپ‌شده در نوت‌بوک Colab",
    },
    {
      key: "gpu_model_name",
      value: "SG161222/RealVisXL_V4.0",
      description: "نام مدل روی ورکر GPU",
    },
  ];

  for (const item of defaults) {
    await prisma.globalSettings.upsert({
      where: { key: item.key },
      update: {},
      create: item,
    });
  }

  console.log("GPU worker settings seeded successfully.");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
