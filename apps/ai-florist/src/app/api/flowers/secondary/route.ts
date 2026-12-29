import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = 'force-dynamic';
const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const catId = searchParams.get('catId');

    const whereClause: any = { 
      isSecondary: true,
      OR: [
        { categories: { some: { id: Number(catId || 0) } } },
        { categories: { none: {} } }
      ]
    };

    const flowers = await prisma.flower.findMany({
      where: whereClause,
      include: { categories: true }
    });

    return NextResponse.json(flowers);
  } catch (error) {
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}