import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = 'force-dynamic';
const prisma = new PrismaClient();

// دریافت لیست گل‌ها
export async function GET() {
  try {
    const flowers = await prisma.flower.findMany({
      include: { 
        colors: true,
        categories: true // دسته‌های متصل را هم برگردان
      },
      orderBy: { id: 'desc' }
    });
    return NextResponse.json(flowers);
  } catch (error) {
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}

// ساخت گل جدید
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const flower = await prisma.flower.create({
      data: {
        name: body.name,
        promptPart: body.promptPart,
        image: body.image,
        pricePerStem: Number(body.pricePerStem),
        isMain: Boolean(body.isMain),
        isSecondary: Boolean(body.isSecondary),
        sendImage: Boolean(body.sendImage),
        // اتصال به دسته‌بندی‌ها
        categories: {
            connect: body.categoryIds.map((id: number) => ({ id: Number(id) }))
        }
      }
    });
    return NextResponse.json(flower);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}