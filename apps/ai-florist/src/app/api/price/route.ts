import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = 'force-dynamic';
const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    console.log("Pricing Request Body:", body); // نمایش ورودی‌ها در ترمینال برای دیباگ

    const { 
      catId, sizeId, styleId, 
      flowerId, secFlowers, 
      fillers, 
      accId 
    } = body;

    let totalPrice = 0;
    const details: any = {};

    // تابع کمکی برای چک کردن ID معتبر
    const isValidId = (id: any) => id && id !== 'null' && id !== 'undefined' && Number(id) > 0;

    // 1. قیمت پایه دسته
    if (isValidId(catId)) {
      const cat = await prisma.category.findUnique({ where: { id: Number(catId) } });
      if (cat) {
        totalPrice += cat.basePrice;
        details.basePrice = cat.basePrice;
      }
    }

    // 2. قیمت اضافه سایز + دریافت ظرفیت گل
    let flowerCount = 0;
    if (isValidId(sizeId)) {
      const size = await prisma.size.findUnique({ where: { id: Number(sizeId) } });
      if (size) {
        totalPrice += size.priceModifier;
        flowerCount = size.flowerCount;
        details.sizeModifier = size.priceModifier;
      }
    }

    // 3. قیمت اضافه استایل
    if (isValidId(styleId)) {
      const style = await prisma.containerStyle.findUnique({ where: { id: Number(styleId) } });
      if (style) {
        totalPrice += style.priceModifier;
        details.styleModifier = style.priceModifier;
      }
    }

    // 4. محاسبه قیمت گل‌ها
    const selectedFlowerIds: number[] = [];
    if (isValidId(flowerId)) selectedFlowerIds.push(Number(flowerId)); // گل اصلی
    
    if (secFlowers && secFlowers !== 'none' && secFlowers !== '') {
        const ids = secFlowers.toString().split(',').map(Number).filter((n: number) => n > 0);
        selectedFlowerIds.push(...ids);
    }

    if (selectedFlowerIds.length > 0 && flowerCount > 0) {
      const flowers = await prisma.flower.findMany({
        where: { id: { in: selectedFlowerIds } }
      });
      
      if (flowers.length > 0) {
        // محاسبه میانگین قیمت هر شاخه
        const totalStemPrice = flowers.reduce((sum, f) => sum + f.pricePerStem, 0);
        const avgStemPrice = totalStemPrice / flowers.length;
        
        // قیمت کل گل‌ها = تعداد گل در سایز * میانگین قیمت
        const flowersCost = Math.round(avgStemPrice * flowerCount);
        totalPrice += flowersCost;
        details.flowersCost = flowersCost;
      }
    }

    // 5. پرکننده‌ها
    if (fillers && fillers !== 'none' && fillers !== '') {
      const fillerIds = fillers.toString().split(',').map(Number).filter((n: number) => n > 0);
      if (fillerIds.length > 0) {
        const fillerItems = await prisma.filler.findMany({ where: { id: { in: fillerIds } } });
        const fillersCost = fillerItems.reduce((sum, f) => sum + f.price, 0);
        totalPrice += fillersCost;
        details.fillersCost = fillersCost;
      }
    }

    // 6. لوازم جانبی
    if (isValidId(accId)) {
      const acc = await prisma.accessory.findUnique({ where: { id: Number(accId) } });
      if (acc) {
        totalPrice += acc.price;
        details.accessoryCost = acc.price;
      }
    }

    console.log("Calculated Price:", totalPrice); // نمایش قیمت نهایی در ترمینال
    return NextResponse.json({ totalPrice, details });

  } catch (error) {
    console.error('Pricing Error:', error);
    return NextResponse.json({ error: 'Calculation Failed' }, { status: 500 });
  }
}