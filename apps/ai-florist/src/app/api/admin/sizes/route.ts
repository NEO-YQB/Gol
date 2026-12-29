import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = 'force-dynamic';
const prisma = new PrismaClient();

// دریافت سایزها (با فیلتر categoryId)
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const categoryId = searchParams.get('categoryId');

  if (!categoryId) {
    return NextResponse.json({ error: 'Category ID required' }, { status: 400 });
  }

  try {
    const sizes = await prisma.size.findMany({
      where: { categoryId: Number(categoryId) },
      orderBy: { flowerCount: 'asc' } // مرتب‌سازی بر اساس تعداد گل
    });
    return NextResponse.json(sizes);
  } catch (error) {
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}

// ایجاد سایز جدید
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, flowerCount, priceModifier, promptPart, categoryId } = body;

    const newSize = await prisma.size.create({
      data: {
        name,
        flowerCount: Number(flowerCount),
        priceModifier: Number(priceModifier),
        promptPart,
        categoryId: Number(categoryId),
      }
    });
    return NextResponse.json(newSize);
  } catch (error) {
    return NextResponse.json({ error: 'Create Failed' }, { status: 500 });
  }
}

// ویرایش سایز
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, name, flowerCount, priceModifier, promptPart } = body;

    const updated = await prisma.size.update({
      where: { id: Number(id) },
      data: {
        name,
        flowerCount: Number(flowerCount),
        priceModifier: Number(priceModifier),
        promptPart,
      }
    });
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: 'Update Failed' }, { status: 500 });
  }
}

// حذف سایز
export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');

  if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

  try {
    await prisma.size.delete({
      where: { id: Number(id) }
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Delete Failed' }, { status: 500 });
  }
}