import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = 'force-dynamic';
const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const accessoryId = searchParams.get('accessoryId');
  if(!accessoryId) return NextResponse.json([]);

  const colors = await prisma.accessoryColor.findMany({
    where: { accessoryId: Number(accessoryId) }
  });
  return NextResponse.json(colors);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const color = await prisma.accessoryColor.create({
    data: {
      name: body.name,
      hexCode: body.hexCode,
      promptPart: body.promptPart,
      accessoryId: Number(body.accessoryId)
    }
  });
  return NextResponse.json(color);
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  await prisma.accessoryColor.delete({ where: { id: Number(id) } });
  return NextResponse.json({ success: true });
}