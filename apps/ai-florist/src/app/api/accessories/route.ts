import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = 'force-dynamic';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const accessories = await prisma.accessory.findMany({
      include: {
        colors: true, // رنگ‌های هر وسیله را هم بیاور
      },
    });

    return NextResponse.json(accessories);
  } catch (error) {
    console.error('Error fetching accessories:', error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}
