import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const dynamic = 'force-dynamic';
const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const tid = searchParams.get('tid');

  if (!tid) return NextResponse.json({ error: 'Transaction ID missing' }, { status: 400 });

  // بررسی امنیت (فقط صاحب تراکنش بتواند ببیند)
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const transaction = await prisma.transaction.findUnique({
      where: { id: tid },
      include: { package: true } // اطلاعات پکیج را هم بیاور
    });

    // چک کردن اینکه تراکنش مال همین کاربر باشد
    // @ts-ignore
    if (!transaction || transaction.userId !== Number(session.user.id)) {
        return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    return NextResponse.json(transaction);
  } catch (error) {
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}