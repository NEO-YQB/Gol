import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = 'force-dynamic';
const prisma = new PrismaClient();

export async function GET() {
  try {
    const settings = await prisma.globalSettings.findMany();
    return NextResponse.json(settings);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { key, value } = body;

    // استفاده از upsert به جای update:
    // اگر کلید بود، آپدیت کن. اگر نبود، بسازش. (کاملا ضد خطا)
    const updated = await prisma.globalSettings.upsert({
      where: { key: key },
      update: { value: value },
      create: { 
          key: key, 
          value: value,
          description: "ایجاد شده توسط سیستم"
      }
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Settings Update Error:", error);
    return NextResponse.json({ error: 'Update Failed' }, { status: 500 });
  }
}