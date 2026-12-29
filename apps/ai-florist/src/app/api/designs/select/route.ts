import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";
const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const isAdmin = req.cookies.get("admin_session")?.value === "active";
    if (!session?.user && !isAdmin) {
      return NextResponse.json(
        { success: false, error: "لطفاً وارد حساب کاربری شوید." },
        { status: 401 }
      );
    }

    // @ts-ignore
    const userId = session?.user?.id ? Number(session.user.id) : null;
    const { imageId, sessionId } = await req.json();

    if (!imageId || !sessionId) {
      return NextResponse.json(
        { success: false, error: "imageId و sessionId الزامی هستند." },
        { status: 400 }
      );
    }

    const target = await prisma.generatedDesignImage.findFirst({
      where: { id: String(imageId), sessionId: String(sessionId), ...(userId ? { userId } : {}) },
    });

    if (!target) {
      return NextResponse.json(
        { success: false, error: "تصویر موردنظر یافت نشد." },
        { status: 404 }
      );
    }

    await prisma.$transaction([
      prisma.generatedDesignImage.updateMany({
        where: { sessionId: String(sessionId), ...(userId ? { userId } : {}) },
        data: { isSelected: false },
      }),
      prisma.generatedDesignImage.update({
        where: { id: target.id },
        data: { isSelected: true },
      }),
    ]);

    const order = await prisma.order.create({
      data: {
        userId,
        totalPrice: 0, // بدون قیمت ثابت؛ فروشندگان در مزایده قیمت‌گذاری می‌کنند
        userPrompt: target.prompt,
        generatedImage: target.imageUrl,
        status: "awaiting_bids",
        details: {
          ...(typeof target.details === "object" && target.details ? (target.details as Record<string, unknown>) : {}),
          selectedImageId: target.id,
          sessionId: target.sessionId,
          modelName: target.modelName,
          seed: target.seed,
        },
      },
    });

    return NextResponse.json({
      success: true,
      orderId: order.id,
      selectedImageId: target.id,
      imageUrl: target.imageUrl,
      status: order.status,
    });
  } catch (error: any) {
    console.error("Select Design Error:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "خطا در ثبت طرح منتخب" },
      { status: 500 }
    );
  }
}
