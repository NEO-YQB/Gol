import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
// 1. ایمپورت‌های مربوط به احراز هویت
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const dynamic = 'force-dynamic';
const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
  try {
    // 2. بررسی لاگین بودن کاربر
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
        return NextResponse.json({ 
            success: false, 
            error: "لطفاً برای ثبت سفارش ابتدا وارد حساب کاربری شوید." 
        }, { status: 401 });
    }

    // گرفتن شناسه کاربر از سشن
    // @ts-ignore
    const userId = Number(session.user.id);

    const body = await req.json();
    const { 
      params, 
      finalPrompt, 
      imageBase64 
    } = body;

    // 3. محاسبه مجدد قیمت (اصلاح شده برای پایداری بیشتر)
    let finalPrice = 0;
    try {
        // *** تغییر مهم: استفاده از http و لوکال هاست برای ارتباط داخلی ***
        const priceRes = await fetch("http://127.0.0.1:3003/api/price", {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(params)
        });
        
        if (priceRes.ok) {
            const priceData = await priceRes.json();
            finalPrice = priceData.totalPrice || 0;
            console.log("Internal Price Calc Success:", finalPrice);
        } else {
            console.error("Internal Price Calc Failed Status:", priceRes.status);
        }
    } catch (e) {
        console.error("Price Calculation Connection Error:", e);
        // اگر محاسبه داخلی شکست خورد، فعلاً خطا ندهیم ولی لاگ کنیم
    }

    if (finalPrice === 0) {
        return NextResponse.json({ success: false, error: "خطا در محاسبه قیمت نهایی" }, { status: 500 });
    }

    // 4. ذخیره تصویر در سرور
    let imagePath = null;
    if (imageBase64) {
        try {
            const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");
            const buffer = Buffer.from(base64Data, 'base64');
            
            const uploadDir = path.join(process.cwd(), "public", "uploads", "orders");
            await mkdir(uploadDir, { recursive: true });
            
            // اضافه کردن userId به نام فایل برای نظم بیشتر
            const filename = `order-${userId}-${Date.now()}.png`;
            const filepath = path.join(uploadDir, filename);
            
            await writeFile(filepath, buffer);
            imagePath = `/uploads/orders/${filename}`;
        } catch (fileError) {
            console.error("File Save Error:", fileError);
            return NextResponse.json({ success: false, error: "خطا در ذخیره تصویر" }, { status: 500 });
        }
    }

    // 5. ثبت در دیتابیس (با اضافه کردن userId)
    const order = await prisma.order.create({
      data: {
        userId: userId, // <--- اتصال سفارش به کاربر لاگین شده
        totalPrice: finalPrice,
        userPrompt: finalPrompt,
        generatedImage: imagePath,
        status: 'pending_payment',
        details: params,
      }
    });

    return NextResponse.json({ success: true, orderId: order.id });

  } catch (error: any) {
    console.error('Order Error:', error);
    return NextResponse.json({ 
        success: false, 
        error: 'Order Creation Failed', 
        details: error.message 
    }, { status: 500 });
  }
}