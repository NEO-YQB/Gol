import 'dotenv/config'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  await prisma.globalSettings.upsert({
    where: { key: 'packages_page_text' },
    update: {},
    create: {
      key: 'packages_page_text',
      value: 'با خرید اشتراک‌های ویژه، بدون محدودیت از هوش مصنوعی استفاده کنید و طرح‌های خلاقانه بسازید.',
      description: 'متن توضیحات بالای صفحه پکیج‌ها'
    }
  });
  console.log('Done.');
}

main()
  .then(async () => { await prisma.$disconnect() })
  .catch(async (e) => { console.error(e); await prisma.$disconnect(); process.exit(1) })