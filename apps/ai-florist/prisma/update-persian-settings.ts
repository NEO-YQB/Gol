import 'dotenv/config'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Updating settings to Persian...')

  const persianBasePrompt = `
تمامی تصاویر در یک استودیو تصویربرداری با رنگ پس زمینه نود کرم باشد.
یک خانم زیبا که یک کلاه فلاپی بر سر دارد و یک پیراهن بلند مطابق تم تصویر بر تن دارد در تصویر حضور داشته باشد.
رنگ گل‌ها تضاد داشته باشد با محیط و لباس خانم تا یک کنتراست ایجاد شود.
بیشتر تمرکز روی گل باشد نه روی خانم داخل عکس.
ابعاد گل‌ها واقعی و متناسب با سبد و آن خانم باشد.
`.trim(); // حذف فاصله‌های اضافی

  await prisma.globalSettings.upsert({
    where: { key: 'base_prompt' },
    update: { value: persianBasePrompt },
    create: {
      key: 'base_prompt',
      value: persianBasePrompt,
      description: 'تنظیمات پایه محیط و کاراکتر (فارسی)'
    }
  });

  console.log('Persian settings updated!');
}

main()
  .then(async () => { await prisma.$disconnect() })
  .catch(async (e) => { console.error(e); await prisma.$disconnect(); process.exit(1) })