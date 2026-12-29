import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import fs from 'fs/promises';
import path from 'path';

export const dynamic = 'force-dynamic';
const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
  try {
    const { targetDate } = await req.json(); // تاریخی که ادمین انتخاب کرده
    const dateLimit = new Date(targetDate);

    // پیدا کردن تمام سفارشاتی که قبل از این تاریخ هستند و عکس دارند
    // فقط پیش‌نویس‌ها (draft) یا سفارشات رها شده (pending_payment) را پاک می‌کنیم
    const oldOrders = await prisma.order.findMany({
      where: {
        createdAt: { lte: dateLimit },
        generatedImage: { not: null },
        status: { in: ['draft', 'pending_payment'] } 
      }
    });

    let deletedFiles = 0;

    for (const order of oldOrders) {
      if (order.generatedImage) {
        try {
          const cleanPath = order.generatedImage.replace('https://ai.golify.shop', '');
          const filePath = path.join(process.cwd(), 'public', cleanPath);
          
          // پاک کردن فایل فیزیکی از هارد
          await fs.unlink(filePath);
          deletedFiles++;
        } catch (fileErr) {
          console.error("File not found or already deleted:", order.generatedImage);
        }

        // آپدیت دیتابیس (عکس را null میکنیم تا ارور ۴۰۴ ندهد)
        await prisma.order.update({
          where: { id: order.id },
          data: { generatedImage: null }
        });
      }
    }

    return NextResponse.json({ success: true, deletedCount: deletedFiles });

  } catch (error: any) {
    console.error('Cleanup Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}