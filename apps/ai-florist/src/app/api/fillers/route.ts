import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = 'force-dynamic';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const fillers = await prisma.filler.findMany();
    return NextResponse.json(fillers);
  } catch (error) {
    console.error('Error fetching fillers:', error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}
