import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = 'force-dynamic';
const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const shapeId = searchParams.get('shapeId');

    // شرط فیلتر: هم باید فعال باشد و هم مربوط به شکل انتخاب شده
    const whereClause: any = { isActive: true };
    
    if (shapeId) {
      whereClause.shapeId = Number(shapeId);
    }

    const styles = await prisma.containerStyle.findMany({
      where: whereClause,
      orderBy: { id: 'asc' }
    });

    return NextResponse.json(styles);
  } catch (error) {
    console.error('Error fetching styles:', error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}