import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = 'force-dynamic';
const prisma = new PrismaClient();

// لیست کاربران
export async function GET() {
  const users = await prisma.user.findMany({ orderBy: { createdAt: 'desc' } });
  return NextResponse.json(users);
}

// ویرایش اعتبار کاربر (شارژ دستی)
export async function PUT(req: NextRequest) {
  const body = await req.json();
  const { userId, credits, expiryDate } = body;

  const user = await prisma.user.update({
    where: { id: Number(userId) },
    data: {
      credits: Number(credits),
      // اگر تاریخ خالی بود null بگذار، وگرنه تاریخ جدید
      creditExpiry: expiryDate ? new Date(expiryDate) : null
    }
  });
  return NextResponse.json(user);
}