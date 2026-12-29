import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = 'force-dynamic';

const prisma = new PrismaClient();

// این تابع آیدی را از آدرس URL می‌خواند
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const id = params.id;

  try {
    // پیدا کردن دسته‌بندی خاص به همراه سایزهایش
    const category = await prisma.category.findUnique({
      where: {
        id: parseInt(id), // تبدیل متن به عدد
      },
      include: {
        sizes: {
          orderBy: {
            flowerCount: 'asc', // مرتب‌سازی از کوچک به بزرگ
          },
        },
      },
    });

    if (!category) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }

    return NextResponse.json(category);
  } catch (error) {
    console.error('Error fetching category details:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
