import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = 'force-dynamic';

const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { 
      catId, sizeId, shapeId, styleId, 
      flowerId, colorId, 
      secFlowers, secColors, // رشته‌هایی مثل "1,2" یا "1-2,3-4"
      fillers, 
      accId, accColorId 
    } = body;

    // 1. دریافت اطلاعات پایه
    const category = await prisma.category.findUnique({ where: { id: Number(catId) } });
    const size = await prisma.size.findUnique({ where: { id: Number(sizeId) } });
    const shape = await prisma.shape.findUnique({ where: { id: Number(shapeId) } });
    const style = await prisma.containerStyle.findUnique({ where: { id: Number(styleId) } });
    const mainFlower = await prisma.flower.findUnique({ where: { id: Number(flowerId) } });
    
    // دریافت رنگ گل اصلی (اگر انتخاب شده باشد)
    let mainColor = null;
    if (colorId && colorId !== '0') {
      mainColor = await prisma.flowerColor.findUnique({ where: { id: Number(colorId) } });
    }

    // 2. ساخت پرامپت پایه
    let prompt = `A high quality, hyper-realistic photo of a ${size?.promptPart} ${category?.promptPart}, ${shape?.promptPart}, made of ${style?.promptPart}. `;
    prompt += `The arrangement features beautiful ${mainColor?.promptPart || ''} ${mainFlower?.promptPart} as the main attraction. `;

    // 3. پردازش گل‌های فرعی
    const secFlowerNames = [];
    if (secColors && secColors !== 'none') {
      const secPairs = secColors.split(','); // ["1-2", "3-5"]
      const secParts = [];
      
      for (const pair of secPairs) {
        const [fid, cid] = pair.split('-');
        const f = await prisma.flower.findUnique({ where: { id: Number(fid) } });
        const c = await prisma.flowerColor.findUnique({ where: { id: Number(cid) } });
        if (f && c) {
          secParts.push(`${c.promptPart} ${f.promptPart}`);
          secFlowerNames.push(`${f.name} (${c.name})`);
        } else if (f) {
           secParts.push(`${f.promptPart}`);
           secFlowerNames.push(f.name);
        }
      }
      if (secParts.length > 0) {
        prompt += `It is accented with ${secParts.join(' and ')}. `;
      }
    }

    // 4. پردازش پرکننده‌ها
    const fillerNames = [];
    if (fillers && fillers !== 'none') {
      const fillerIds = fillers.split(',').map(Number);
      const fillerItems = await prisma.filler.findMany({ where: { id: { in: fillerIds } } });
      const fillerPrompts = fillerItems.map(f => f.promptPart);
      fillerNames.push(...fillerItems.map(f => f.name));
      
      if (fillerPrompts.length > 0) {
        prompt += `Decorated with ${fillerPrompts.join(' and ')}. `;
      }
    }

    // 5. پردازش لوازم جانبی
    let accName = null;
    if (accId && accId !== 'none') {
      const acc = await prisma.accessory.findUnique({ where: { id: Number(accId) } });
      const accColor = (accColorId && accColorId !== 'none') 
        ? await prisma.accessoryColor.findUnique({ where: { id: Number(accColorId) } }) 
        : null;
      
      if (acc) {
        prompt += `The design is finished with a ${accColor?.promptPart || ''} ${acc.promptPart}. `;
        accName = `${acc.name} ${accColor?.name || ''}`;
      }
    }

    // اضافه کردن جزئیات نهایی به پرامپت
    prompt += "Professional studio lighting, 8k resolution, cinematic composition, elegant atmosphere.";

    // بازگشت اطلاعات کامل به فرانت
    return NextResponse.json({
      details: {
        category: category?.name,
        size: size?.name,
        shape: shape?.name,
        style: style?.name,
        mainFlower: `${mainFlower?.name} ${mainColor?.name || ''}`,
        secondaryFlowers: secFlowerNames,
        fillers: fillerNames,
        accessory: accName,
      },
      finalPrompt: prompt
    });

  } catch (error) {
    console.error('Error generating summary:', error);
    return NextResponse.json({ error: 'Failed to generate summary' }, { status: 500 });
  }
}
