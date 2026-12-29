import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = 'force-dynamic';
const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const shapeId = searchParams.get('shapeId');
    const where = shapeId ? { shapeId: Number(shapeId) } : {};

    const styles = await prisma.containerStyle.findMany({
      where,
      orderBy: { id: 'asc' }
    });
    return NextResponse.json(styles);
  } catch (error) {
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    const style = await prisma.containerStyle.create({
      data: {
        name: body.name,
        promptPart: body.promptPart,
        colorCode: body.colorCode, 
        image: body.image, // *** اطمینان از ذخیره آدرس تصویر ***
        priceModifier: Number(body.priceModifier),
        sendImage: Boolean(body.sendImage),
        isActive: Boolean(body.isActive),
        shapeId: Number(body.shapeId),
      }
    });
    return NextResponse.json(style);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Create Failed' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID missing' }, { status: 400 });

    await prisma.containerStyle.delete({ where: { id: Number(id) } });
    return NextResponse.json({ success: true });
  } catch (error) {
      return NextResponse.json({ error: 'Delete Failed' }, { status: 500 });
  }
}