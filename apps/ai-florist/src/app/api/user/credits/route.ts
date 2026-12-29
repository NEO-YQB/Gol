import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const prisma = new PrismaClient();

export async function GET() {
  const session = await getServerSession(authOptions);
  
  // خواندن تنظیمات
  const setting = await prisma.globalSettings.findUnique({
      where: { key: 'enable_credit_system' }
  });
  const isEnabled = setting?.value === 'true';

  if (!session || !session.user) {
    return NextResponse.json({ credits: 0, isEnabled });
  }

  // @ts-ignore
  const userId = Number(session.user.id);
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { credits: true }
  });

  return NextResponse.json({ 
      credits: user?.credits || 0,
      isEnabled: isEnabled // این فیلد جدید است
  });
}