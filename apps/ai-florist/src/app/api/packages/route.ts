import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = 'force-dynamic';
const prisma = new PrismaClient();

export async function GET() {
  try {
    // 1. دریافت پکیج‌های فعال
    const packages = await prisma.creditPackage.findMany({
      where: { isActive: true },
      orderBy: { price: 'asc' }
    });

    // 2. دریافت متن توضیحات
    const setting = await prisma.globalSettings.findUnique({
      where: { key: 'packages_page_text' }
    });

    return NextResponse.json({
      packages,
      description: setting?.value || "لطفاً یک پکیج انتخاب کنید."
    });
  } catch (error) {
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}