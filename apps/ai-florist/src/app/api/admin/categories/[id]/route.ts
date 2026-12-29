import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = 'force-dynamic';
const prisma = new PrismaClient();

// 1. دریافت اطلاعات یک دسته
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const category = await prisma.category.findUnique({
      where: { id: Number(params.id) },
    });
    return NextResponse.json(category);
  } catch (error) {
    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  }
}

// 2. ویرایش دسته (Update)
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json(); // الان درست شد (req با ورودی تابع یکی است)
    const { name, slug, promptPart, basePrice, image, sendImage, isActive } = body;

    const updated = await prisma.category.update({
      where: { id: Number(params.id) },
      data: {
        name,
        slug,
        promptPart,
        basePrice: Number(basePrice),
        image,
        sendImage: Boolean(sendImage),
        isActive: Boolean(isActive),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Update Failed' }, { status: 500 });
  }
}

// 3. حذف دسته (Delete)
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.category.delete({
      where: { id: Number(params.id) },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Delete Failed' }, { status: 500 });
  }
}