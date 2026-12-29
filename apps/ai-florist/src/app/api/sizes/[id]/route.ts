import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = 'force-dynamic';

const prisma = new PrismaClient();

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const id = params.id;

  try {
    // پیدا کردن سایز به همراه شکل‌هایش
    const size = await prisma.size.findUnique({
      where: {
        id: parseInt(id),
      },
      include: {
        shapes: true, // شکل‌های مرتبط را هم بیاور
      },
    });

    if (!size) {
      return NextResponse.json({ error: 'Size not found' }, { status: 404 });
    }

    return NextResponse.json(size);
  } catch (error) {
    console.error('Error fetching size details:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
