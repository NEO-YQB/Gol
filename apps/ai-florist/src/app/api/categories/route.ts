import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = 'force-dynamic';

const prisma = new PrismaClient();

export async function GET() {
  try {
    // دریافت دسته‌بندی‌ها به همراه سایزها و شکل‌ها (برای استفاده در مراحل بعد)
    const categories = await prisma.category.findMany({
      where: {
        isActive: true, // فقط فعال‌ها
      },
      include: {
        sizes: {
          include: {
            shapes: true,
          },
        },
      },
      orderBy: { id: 'asc' }
    });

    return NextResponse.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json(
      { error: 'Failed to fetch categories' },
      { status: 500 }
    );
  }
}
