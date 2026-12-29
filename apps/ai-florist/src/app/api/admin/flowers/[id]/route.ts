import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = 'force-dynamic';
const prisma = new PrismaClient();

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const flower = await prisma.flower.findUnique({
      where: { id: Number(params.id) },
      include: { 
        categories: true // بسیار مهم: این خط باعث می‌شود دسته‌ها برگردند
      }
    });
    
    if (!flower) return NextResponse.json({ error: 'Not Found' }, { status: 404 });
    
    return NextResponse.json(flower);
  } catch (error) {
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const updated = await prisma.flower.update({
      where: { id: Number(params.id) },
      data: {
        name: body.name,
        promptPart: body.promptPart,
        image: body.image,
        pricePerStem: Number(body.pricePerStem),
        isMain: Boolean(body.isMain),
        isSecondary: Boolean(body.isSecondary),
        sendImage: Boolean(body.sendImage),
        categories: {
            set: [], // پاک کردن قبلی‌ها
            connect: body.categoryIds.map((id: number) => ({ id: Number(id) }))
        }
      }
    });
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: 'Update Failed' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.flower.delete({ where: { id: Number(params.id) } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Delete Failed' }, { status: 500 });
  }
}