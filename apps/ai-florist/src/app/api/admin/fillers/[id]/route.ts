import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = 'force-dynamic';
const prisma = new PrismaClient();

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const filler = await prisma.filler.findUnique({
      where: { id: Number(params.id) }
    });
    return NextResponse.json(filler);
  } catch (error) {
    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const updated = await prisma.filler.update({
      where: { id: Number(params.id) },
      data: {
        name: body.name,
        promptPart: body.promptPart,
        image: body.image,
        price: Number(body.price),
        sendImage: Boolean(body.sendImage),
      }
    });
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: 'Update Failed' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.filler.delete({ where: { id: Number(params.id) } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Delete Failed' }, { status: 500 });
  }
}