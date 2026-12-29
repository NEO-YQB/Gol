import 'dotenv/config'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  await prisma.globalSettings.upsert({
    where: { key: 'zarinpal_merchant_id' },
    update: {},
    create: {
      key: 'zarinpal_merchant_id',
      value: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx', // 36 کاراکتر
      description: 'کد مرچنت (درگاه پرداخت) زرین پال'
    }
  });
  console.log('ZarinPal setting added.');
}

main().finally(async () => { await prisma.$disconnect() })