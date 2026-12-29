import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = 'force-dynamic';
const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const authority = searchParams.get('Authority');
  const status = searchParams.get('Status');

  const domain = "https://ai.golify.shop";

  if (status !== 'OK' || !authority) {
    return NextResponse.redirect(`${domain}/pricing?status=failed`);
  }

  try {
    const transaction = await prisma.transaction.findFirst({
      where: { authority: authority },
      include: { package: true }
    });

    if (!transaction) return NextResponse.redirect(`${domain}/pricing?status=error`);
    if (transaction.status === 'success') return NextResponse.redirect(`${domain}/payment/success?tid=${transaction.id}`);

    const setting = await prisma.globalSettings.findUnique({ where: { key: 'zarinpal_merchant_id' } });
    let merchantId = setting?.value;
    if (!merchantId || merchantId.length < 36) {
        merchantId = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx";
    }

    const amountRial = transaction.amount * 10; 

    // *** تغییر مهم: ارسال درخواست تایید به sandbox زرین پال ***
    const verifyRes = await fetch("https://sandbox.zarinpal.com/pg/v4/payment/verify.json", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({
            merchant_id: merchantId,
            amount: amountRial,
            authority: authority
        })
    });

    const verifyData = await verifyRes.json();

    if (verifyData.data && (verifyData.data.code === 100 || verifyData.data.code === 101)) {
        
        await prisma.transaction.update({
            where: { id: transaction.id },
            data: { status: 'success' }
        });

        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + transaction.package.durationDays);

        await prisma.user.update({
            where: { id: transaction.userId },
            data: {
                credits: { increment: transaction.package.credits },
                creditExpiry: expiryDate
            }
        });

        return NextResponse.redirect(`${domain}/payment/success?tid=${transaction.id}`);
    } else {
        await prisma.transaction.update({
            where: { id: transaction.id },
            data: { status: 'failed' }
        });
        console.error("ZarinPal Verify Error:", verifyData.errors);
        return NextResponse.redirect(`${domain}/pricing?status=failed`);
    }

  } catch (error) {
    console.error("Verify Error:", error);
    return NextResponse.redirect(`${domain}/pricing?status=error`);
  }
}