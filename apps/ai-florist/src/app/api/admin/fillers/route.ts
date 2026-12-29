import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = 'force-dynamic';
const prisma = new PrismaClient();

export async function GET() {
  try {
    const fillers = await prisma.filler.findMany({
      orderBy: { id: 'desc' }
    });
    return NextResponse.json(fillers);
  } catch (error) {
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const filler = await prisma.filler.create({
      data: {
        name: body.name,
        promptPart: body.promptPart,
        image: body.image,
        price: Number(body.price),
        sendImage: Boolean(body.sendImage),
      }
    });
    return NextResponse.json(filler);
  } catch (error) {
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}