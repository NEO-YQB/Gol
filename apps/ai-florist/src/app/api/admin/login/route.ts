import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = 'force-dynamic';
const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { username, password } = body;

    console.log("Login attempt for:", username); // برای دیباگ در ترمینال

    // پیدا کردن ادمین
    const admin = await prisma.adminUser.findUnique({
      where: { username }
    });

    if (!admin) {
        console.log("User not found");
        return NextResponse.json({ error: 'کاربری یافت نشد' }, { status: 401 });
    }

    // بررسی رمز عبور
    if (admin.password !== password) {
        console.log("Wrong password");
        return NextResponse.json({ error: 'رمز عبور اشتباه است' }, { status: 401 });
    }

    // --- تغییر مهم: تنظیم کوکی روی Response ---
    const response = NextResponse.json({ success: true });

    response.cookies.set({
      name: 'admin_session',
      value: 'active',
      httpOnly: true,
      path: '/',
      maxAge: 60 * 60 * 24, // 1 روز
      sameSite: 'lax', // برای سازگاری بهتر
    });

    console.log("Login successful, cookie set.");
    return response;

  } catch (error) {
    console.error("Login Error:", error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}