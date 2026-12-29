import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = 'force-dynamic';

const prisma = new PrismaClient();

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!params.id) {
    return NextResponse.json({ error: 'Flower ID missing' }, { status: 400 });
  }

  try {
    const colors = await prisma.flowerColor.findMany({
      where: {
        flowerId: parseInt(params.id),
      },
    });

    return NextResponse.json(colors);
  } catch (error) {
    console.error('Error fetching flower colors:', error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}
