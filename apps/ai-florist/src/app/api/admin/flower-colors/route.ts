import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = 'force-dynamic';
const prisma = new PrismaClient();

// دریافت رنگ‌های یک گل خاص
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const flowerId = searchParams.get('flowerId');
  
  if(!flowerId) return NextResponse.json([]);

  const colors = await prisma.flowerColor.findMany({
    where: { flowerId: Number(flowerId) }
  });
  return NextResponse.json(colors);
}

// افزودن/ویرایش/حذف (ساده‌سازی شده در یک فایل)
export async function POST(req: NextRequest) {
  const body = await req.json();
  const color = await prisma.flowerColor.create({
    data: {
      name: body.name,
      hexCode: body.hexCode,
      promptPart: body.promptPart,
      flowerId: Number(body.flowerId)
    }
  });
  return NextResponse.json(color);
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  await prisma.flowerColor.delete({ where: { id: Number(id) } });
  return NextResponse.json({ success: true });
}