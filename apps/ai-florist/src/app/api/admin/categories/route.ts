import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = 'force-dynamic';
const prisma = new PrismaClient();

// 1. دریافت لیست دسته‌ها
export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      include: { sizes: true }, // تعداد سایزها را هم بدانیم بد نیست
      orderBy: { id: 'asc' }
    });
    return NextResponse.json(categories);
  } catch (error) {
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}

// 2. ساخت دسته جدید
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, slug, promptPart, basePrice, image, sendImage } = body;

    const newCategory = await prisma.category.create({
      data: {
        name,
        slug,
        promptPart,
        basePrice: Number(basePrice),
        image,
        sendImage: Boolean(sendImage),
        isActive: true,
      }
    });

    return NextResponse.json(newCategory);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Create Failed' }, { status: 500 });
  }
}