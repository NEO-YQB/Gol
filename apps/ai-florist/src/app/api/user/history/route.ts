import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const dynamic = 'force-dynamic';
const prisma = new PrismaClient();

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    // @ts-ignore
    const userId = Number(session.user.id);

    const orders = await prisma.order.findMany({
      where: { 
        userId: userId,
        generatedImage: { not: null },
        // نمایش هم پیش‌نویس‌ها و هم سفارشات در انتظار پرداخت
        status: { in: ['draft', 'pending_payment'] }
      },
      orderBy: { createdAt: 'desc' },
      take: 20 
    });

    return NextResponse.json(orders);
  } catch (error) {
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}