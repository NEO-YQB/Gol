import 'dotenv/config'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  await prisma.globalSettings.upsert({
    where: { key: 'auto_cleanup_enabled' },
    update: {},
    create: {
      key: 'auto_cleanup_enabled',
      value: 'true', // پیش‌فرض روشن
      description: 'فعال بودن پاکسازی خودکار تصاویر قدیمی (true/false)'
    }
  });
  console.log('Cleanup setting added.');
}

main().finally(async () => { await prisma.$disconnect() })