import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = 'force-dynamic';
const prisma = new PrismaClient();

export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: { name: true, email: true, wpId: true } // آوردن اطلاعات کاربری که سفارش داده
        }
      },
      take: 50 // فعلا ۵۰ سفارش آخر را می‌آوریم
    });

    return NextResponse.json(orders);
  } catch (error) {
    console.error("Fetch Orders Error:", error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}