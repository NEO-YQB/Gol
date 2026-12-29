import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const dynamic = 'force-dynamic';
const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "لطفاً ابتدا وارد شوید" }, { status: 401 });
    }

    const { packageId } = await req.json();
    // @ts-ignore
    const userId = Number(session.user.id);
    const user = await prisma.user.findUnique({ where: { id: userId } });

    const pkg = await prisma.creditPackage.findUnique({ where: { id: Number(packageId) } });
    if (!pkg) return NextResponse.json({ error: "پکیج نامعتبر" }, { status: 404 });

    const setting = await prisma.globalSettings.findUnique({ where: { key: 'zarinpal_merchant_id' } });
    
    // در حالت تستی، اگر مرچنت نداشتیم، یک کد 36 رقمی فیک میفرستیم
    let merchantId = setting?.value;
    if (!merchantId || merchantId.length < 36) {
        merchantId = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx";
    }

    const amountRial = pkg.price * 10; 
    const callbackUrl = "https://ai.golify.shop/api/payment/verify";
    const description = `خرید ${pkg.name} - کاربر ${user?.email || userId}`;

    // *** تغییر مهم: استفاده از آدرس sandbox (تستی) زرین پال ***
    const zarinpalRes = await fetch("https://sandbox.zarinpal.com/pg/v4/payment/request.json", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({
            merchant_id: merchantId,
            amount: amountRial,
            description: description,
            callback_url: callbackUrl,
            metadata: { email: user?.email || "" }
        })
    });

    const zarinpalData = await zarinpalRes.json();

    if (zarinpalData.data && zarinpalData.data.code === 100) {
        const authority = zarinpalData.data.authority;

        await prisma.transaction.create({
          data: {
            amount: pkg.price,
            userId: userId,
            packageId: pkg.id,
            status: "pending",
            authority: authority 
          }
        });

        // *** تغییر مهم: انتقال به آدرس sandbox زرین پال ***
        const paymentUrl = `https://sandbox.zarinpal.com/pg/StartPay/${authority}`;
        return NextResponse.json({ url: paymentUrl });
    } else {
        console.error("ZarinPal Error:", zarinpalData.errors);
        return NextResponse.json({ error: "خطا در اتصال به درگاه تستی زرین پال" }, { status: 500 });
    }

  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Payment Init Failed' }, { status: 500 });
  }
}