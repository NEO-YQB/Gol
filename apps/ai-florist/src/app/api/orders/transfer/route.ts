import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import https from "https"; // برای دور زدن SSL

export const dynamic = 'force-dynamic';
const prisma = new PrismaClient();

// تابع درخواست به وردپرس (مشابه لاگین)
function sendToWordpress(body: any): Promise<any> {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(body);

    const options = {
      hostname: '185.110.189.235', // آی‌پی سرور (همانی که در لاگین کار کرد)
      port: 443,
      path: '/wp-json/golify/v1/prepare_cart',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
        'Host': 'golify.shop', // هدر هاست برای آپاچی
      },
      servername: 'golify.shop', // تنظیم SNI برای عبور از SSL
      rejectUnauthorized: false, // نادیده گرفتن خطای گواهی در لوکال
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        console.log("WP Transfer Status:", res.statusCode);
        try {
            // اگر پاسخ موفق بود (200) یا ریدارکت (301/302)
            if (res.statusCode && res.statusCode >= 200 && res.statusCode < 400) {
                resolve(JSON.parse(data));
            } else {
                console.error("WP Error Body:", data);
                resolve(null);
            }
        } catch (e) {
            console.error("WP JSON Parse Error:", e);
            console.error("Raw Data:", data);
            resolve(null);
        }
      });
    });
    
    req.on('error', (e) => {
        console.error("WP Network Error:", e);
        resolve(null);
    });

    req.write(postData);
    req.end();
  });
}

export async function POST(req: NextRequest) {
  try {
    const { orderId } = await req.json();

    const order = await prisma.order.findUnique({
        where: { id: orderId }
    });

    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    
    // 1. اطلاعات پایه
    const productId = 15347; // شناسه محصول در ووکامرس
    const price = order.totalPrice;
    
    // 2. ساخت لینک تصویر
    const imagePath = order.generatedImage || "";
    // تبدیل به لینک کامل (https://ai.golify.shop/uploads/...)
    const imageUrl = imagePath.startsWith('http') 
        ? imagePath 
        : `https://ai.golify.shop${imagePath.startsWith('/') ? imagePath : '/' + imagePath}`;
    
    // 3. امن‌سازی لینک برای ارسال در URL (تبدیل کاراکترهای خاص)
    const safeImageUrl = encodeURIComponent(imageUrl);
    
    // 4. ساخت لینک انتقال مستقیم
    // پارامترها: ai_p (قیمت) و ai_url (لینک تصویر)
    const targetUrl = `https://golify.shop/checkout/?add-to-cart=${productId}&ai_p=${price}&ai_url=${safeImageUrl}`;

    console.log("Transfer Link:", targetUrl);
    
    return NextResponse.json({ url: targetUrl });

  } catch (error: any) {
    console.error("Transfer Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}