import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = 'force-dynamic';
const prisma = new PrismaClient();

// لیست پکیج‌ها
export async function GET() {
  const packages = await prisma.creditPackage.findMany({ orderBy: { price: 'asc' } });
  return NextResponse.json(packages);
}

// ساخت پکیج
export async function POST(req: NextRequest) {
  const body = await req.json();
  const pkg = await prisma.creditPackage.create({
    data: {
      name: body.name,
      credits: Number(body.credits),
      durationDays: Number(body.durationDays),
      price: Number(body.price),
      isActive: Boolean(body.isActive)
    }
  });
  return NextResponse.json(pkg);
}

// حذف پکیج
export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  await prisma.creditPackage.delete({ where: { id: Number(id) } });
  return NextResponse.json({ success: true });
}