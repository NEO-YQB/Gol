import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = 'force-dynamic';
const prisma = new PrismaClient();

// دریافت اشکال (با فیلتر سایز)
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const sizeId = searchParams.get('sizeId');

    if (!sizeId) {
      return NextResponse.json([]);
    }

    const shapes = await prisma.shape.findMany({
      where: { sizeId: Number(sizeId) },
      orderBy: { id: 'asc' }
    });
    
    return NextResponse.json(shapes);
  } catch (error) {
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}

// ایجاد شکل جدید
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const shape = await prisma.shape.create({
      data: {
        name: body.name,
        promptPart: body.promptPart,
        sizeId: Number(body.sizeId),
        sendImage: Boolean(body.sendImage)
      }
    });
    return NextResponse.json(shape);
  } catch (error) {
    return NextResponse.json({ error: 'Create Failed' }, { status: 500 });
  }
}

// حذف شکل (این قسمت مشکل داشت)
export async function DELETE(req: NextRequest) {
  try {    
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id'); 

    if(!id) return NextResponse.json({ error: 'ID missing' }, { status: 400 });

    await prisma.shape.delete({
      where: { id: Number(id) }
    });
    return NextResponse.json({ success: true });

  } catch (error) {
    return NextResponse.json({ error: 'Delete Failed' }, { status: 500 });
  }
}