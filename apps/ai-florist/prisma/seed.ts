import 'dotenv/config'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Start seeding...')

  // --- 1. ساخت یوزر ادمین (Admin User) ---
  const admin = await prisma.adminUser.upsert({
    where: { username: 'admin' },
    update: {}, // اگر وجود داشت، تغییری نده
    create: {
      username: 'afshin',
      password: 'Afshin1369', // رمز عبور ساده (در مرحله بعد امنیتی‌اش میکنیم)
    }
  });
  console.log('Admin user created/verified.');

  // --- 2. تنظیمات کلی (API Keys) ---
  await prisma.globalSettings.upsert({
    where: { key: 'nano_api_key' }, // یا google_api_key
    update: {},
    create: {
      key: 'nano_api_key',
      value: '', // اینجا اگر کلیدی دارید بگذارید، اگر نه در پنل ادمین ست میکنید
      description: 'کلید API هوش مصنوعی'
    }
  });

  await prisma.globalSettings.upsert({
    where: { key: 'google_model_name' },
    update: {},
    create: {
      key: 'google_model_name',
      value: 'gemini-3-pro-image-preview',
      description: 'نام مدل هوش مصنوعی'
    }
  });

  // --- 3. دسته‌بندی‌ها (ساختار درختی کامل) ---
  const catCount = await prisma.category.count();
  if (catCount === 0) {
    await prisma.category.create({
      data: {
        name: 'باکس گل',
        slug: 'flower-box',
        basePrice: 250000,
        promptPart: 'a luxurious flower box',
        sizes: {
          create: [
            {
              name: 'بزرگ',
              flowerCount: 50,
              priceModifier: 150000,
              promptPart: 'huge grand size',
              shapes: {
                create: [
                  { 
                    name: 'قلب', 
                    promptPart: 'heart shape box',
                    // استایل‌های مخصوص باکس قلبی بزرگ
                    styles: {
                        create: [
                            { name: 'مخملی قرمز', promptPart: 'red velvet texture', colorCode: '#8B0000' },
                            { name: 'چوبی', promptPart: 'wooden texture', colorCode: '#8B4513' }
                        ]
                    }
                  },
                  { 
                    name: 'دایره', 
                    promptPart: 'round shape box',
                    styles: {
                        create: [
                            { name: 'مرمری سفید', promptPart: 'white marble texture', colorCode: '#FFFFFF' },
                            { name: 'مشکی مات', promptPart: 'matte black texture', colorCode: '#000000' }
                        ]
                    }
                  }
                ]
              }
            }
          ]
        }
      }
    });
    console.log('Category Tree created.');
  }

  // --- 4. گل‌ها با قیمت (Flowers) ---
  const flowerCount = await prisma.flower.count();
  if (flowerCount === 0) {
    await prisma.flower.create({
      data: {
        name: 'رز هلندی',
        promptPart: 'dutch rose flowers',
        pricePerStem: 45000, // شاخه‌ای 45 هزار تومان
        isMain: true,
        sendImage: true, // گل مهم است، تصویرش به هوش مصنوعی برود
        colors: {
          create: [
            { name: 'قرمز آتشین', promptPart: 'vibrant red', hexCode: '#FF0000' },
            { name: 'سفید صدفی', promptPart: 'pearl white', hexCode: '#FFFFFF' }
          ]
        }
      }
    });

    await prisma.flower.create({
      data: {
        name: 'ارکیده',
        promptPart: 'orchid flowers',
        pricePerStem: 80000, // شاخه‌ای 80 هزار تومان
        isMain: true,
        sendImage: true,
        colors: {
          create: [
            { name: 'بنفش', promptPart: 'purple', hexCode: '#800080' },
            { name: 'سفید', promptPart: 'white', hexCode: '#FFFFFF' }
          ]
        }
      }
    });
    console.log('Flowers created.');
  }

  // --- 5. اکسسوری (Accessories) ---
  const accCount = await prisma.accessory.count();
  if (accCount === 0) {
    await prisma.accessory.create({
      data: {
        name: 'روبان ساتن',
        promptPart: 'tied with a satin ribbon',
        price: 35000, // 35 هزار تومان
        sendImage: false,
        colors: {
          create: [
            { name: 'طلایی', promptPart: 'gold', hexCode: '#FFD700' },
            { name: 'قرمز', promptPart: 'red', hexCode: '#FF0000' }
          ]
        }
      }
    });
    console.log('Accessories created.');
  }

  console.log('Seeding finished successfully.');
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
