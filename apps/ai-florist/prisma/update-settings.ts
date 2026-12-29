import 'dotenv/config'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Updating settings only...')

  // 1. پرامپت پایه
  await prisma.globalSettings.upsert({
    where: { key: 'base_prompt' },
    update: {}, // اگر هست دست نزن
    create: {
      key: 'base_prompt',
      value: 'A high quality, hyper-realistic photo of a',
      description: 'متن شروع پرامپت'
    }
  });

  // 2. استایل نهایی
  await prisma.globalSettings.upsert({
    where: { key: 'prompt_style' },
    update: {},
    create: {
      key: 'prompt_style',
      value: 'Professional studio lighting, 8k resolution, cinematic composition, elegant atmosphere.',
      description: 'استایل انتهای پرامپت'
    }
  });

  console.log('Settings updated successfully!');
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })