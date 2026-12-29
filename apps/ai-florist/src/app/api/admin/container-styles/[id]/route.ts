import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = 'force-dynamic';
const prisma = new PrismaClient();

// دریافت تکی
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const style = await prisma.containerStyle.findUnique({
      where: { id: Number(params.id) }
    });
    return NextResponse.json(style);
  } catch (error) {
    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  }
}

// ویرایش
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const updated = await prisma.containerStyle.update({
      where: { id: Number(params.id) },
      data: {
        name: body.name,
        promptPart: body.promptPart,
        colorCode: body.colorCode,
        image: body.image,
        priceModifier: Number(body.priceModifier),
        sendImage: Boolean(body.sendImage),
        isActive: Boolean(body.isActive),
      }
    });
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: 'Update Failed' }, { status: 500 });
  }
}

// حذف
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.containerStyle.delete({ where: { id: Number(params.id) } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Delete Failed' }, { status: 500 });
  }
}