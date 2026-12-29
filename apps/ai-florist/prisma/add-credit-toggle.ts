import 'dotenv/config'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Adding credit toggle setting...')

  await prisma.globalSettings.upsert({
    where: { key: 'enable_credit_system' },
    update: {},
    create: {
      key: 'enable_credit_system',
      value: 'true', // پیش‌فرض روشن است
      description: 'وضعیت سیستم اعتباری (true = پولی / false = رایگان)'
    }
  });

  console.log('Setting added.');
}

main()
  .then(async () => { await prisma.$disconnect() })
  .catch(async (e) => { console.error(e); await prisma.$disconnect(); process.exit(1) })