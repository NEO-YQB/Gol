import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import fs from 'fs/promises';
import path from 'path';

export const dynamic = 'force-dynamic';
const prisma = new PrismaClient();

export async function GET() {
  try {
    // 1. بررسی وضعیت تنظیمات
    const setting = await prisma.globalSettings.findUnique({
        where: { key: 'auto_cleanup_enabled' }
    });

    if (setting?.value !== 'true') {
        return NextResponse.json({ message: "Auto cleanup is disabled in settings." });
    }

    // 2. محاسبه تاریخ (۴۸ ساعت پیش)
    const dateLimit = new Date();
    dateLimit.setHours(dateLimit.getHours() - 48);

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
          await fs.unlink(filePath);
          deletedFiles++;
        } catch (e) {}

        await prisma.order.update({
          where: { id: order.id },
          data: { generatedImage: null }
        });
      }
    }

    return NextResponse.json({ success: true, deletedCount: deletedFiles });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}