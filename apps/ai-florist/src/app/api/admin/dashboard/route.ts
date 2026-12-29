import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = 'force-dynamic';
const prisma = new PrismaClient();

export async function GET() {
  try {
    // 1. تعداد کل کاربران
    const userCount = await prisma.user.count();

    // 2. تعداد کل طراحی‌ها (سفارشات AI)
    const orderCount = await prisma.order.count();

    // 3. تعداد کل گل‌های تعریف شده در سیستم
    const flowerCount = await prisma.flower.count();

    // 4. محاسبه مجموع درآمد (فقط تراکنش‌های موفق)
    const revenueAgg = await prisma.transaction.aggregate({
      _sum: { amount: true },
      where: { status: 'success' }
    });
    const totalRevenue = revenueAgg._sum.amount || 0;

    // 5. دریافت ۵ سفارش (طراحی) آخر برای نمایش در جدول سریع
    const recentOrders = await prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true, email: true } }
      }
    });

    return NextResponse.json({
      userCount,
      orderCount,
      flowerCount,
      totalRevenue,
      recentOrders
    });

  } catch (error) {
    console.error("Dashboard API Error:", error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}