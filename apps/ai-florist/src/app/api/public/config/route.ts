import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

export const dynamic = "force-dynamic";
const prisma = new PrismaClient();

export async function GET() {
  try {
    const videoSetting = await prisma.globalSettings.findUnique({
      where: { key: "homepage_video_url" },
    });

    return NextResponse.json({
      homepage_video_url: videoSetting?.value || null,
    });
  } catch (error) {
    console.error("Public Config Error:", error);
    return NextResponse.json({ homepage_video_url: null }, { status: 500 });
  }
}
