import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

export const dynamic = "force-dynamic";
const prisma = new PrismaClient();

const DEFAULT_NEGATIVE_PROMPT =
  "closed box, box lid, lid on box, covered box, gift box lid, empty box, sparse flowers, few flowers, " +
  "loose stems on table, wrong flower color, full body portrait, woman standing, fashion model, " +
  "floppy hat, giant pillar, tall pedestal column, marble hall, columns, busy background, face in focus, " +
  "cartoon, anime, illustration, painting, 3d render, cgi, plastic flowers, fake flowers, " +
  "deformed hands, extra fingers, missing fingers, bad anatomy, blurry, lowres, watermark, text, logo";

const DEFAULT_STUDIO_STYLE =
  "clean warm cream studio backdrop, soft natural daylight, crisp petals, photorealistic product photo, 85mm";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      catId,
      sizeId,
      shapeId,
      styleId,
      flowerId,
      colorId,
      secColors,
      fillers,
      accId,
      accColorId,
    } = body;

    const isValidId = (id: unknown) =>
      id !== undefined && id !== null && id !== "null" && Number(id) > 0;

    // 1. تنظیمات پایه
    const settings = await prisma.globalSettings.findMany({
      where: { key: { in: ["base_prompt_en", "negative_prompt"] } },
    });
    const config = settings.reduce((acc, curr) => {
      acc[curr.key] = curr.value;
      return acc;
    }, {} as Record<string, string>);

    const studioStyle = config["base_prompt_en"] || DEFAULT_STUDIO_STYLE;
    const negativePrompt = config["negative_prompt"] || DEFAULT_NEGATIVE_PROMPT;

    // 2. واکشی داده‌ها از دیتابیس
    const category = isValidId(catId)
      ? await prisma.category.findUnique({ where: { id: Number(catId) } })
      : null;
    const size = isValidId(sizeId)
      ? await prisma.size.findUnique({ where: { id: Number(sizeId) } })
      : null;
    const shape = isValidId(shapeId)
      ? await prisma.shape.findUnique({ where: { id: Number(shapeId) } })
      : null;
    const style = isValidId(styleId)
      ? await prisma.containerStyle.findUnique({ where: { id: Number(styleId) } })
      : null;
    const mainFlower = isValidId(flowerId)
      ? await prisma.flower.findUnique({ where: { id: Number(flowerId) } })
      : null;
    const mainColor = isValidId(colorId)
      ? await prisma.flowerColor.findUnique({ where: { id: Number(colorId) } })
      : null;

    const catSlug = (category?.slug || "").toLowerCase();
    const catName = category?.name || "";
    const isBridal =
      catSlug.includes("bridal") || catSlug.includes("bride") || catName.includes("عروس");
    const isBouquet = catSlug.includes("bouquet") || catName.includes("دسته");
    const isStand =
      catSlug.includes("stand") || catName.includes("استند") || catName.includes("تاج");

    // 3. گل اصلی + رنگ (در اولویت اول پرامپت تا رنگ ظرف با رنگ گل قاطی نشود!)
    let mainFlowerDisplay = "";
    let mainFlowerShort = "fresh flowers";
    if (mainFlower) {
      mainFlowerDisplay = mainFlower.name + (mainColor ? ` (${mainColor.name})` : "");
      const mainColorEn = mainColor?.promptPart?.trim() || "";
      const mainFlowerEn = mainFlower.promptPart?.trim() || mainFlower.name;
      mainFlowerShort = [mainColorEn, mainFlowerEn].filter(Boolean).join(" ");
    }

    const stemCount = size?.flowerCount && size.flowerCount > 0 ? size.flowerCount : 30;
    const shapeEn = (shape?.promptPart?.trim() || "round").replace(/\bbox\b/gi, "").trim();
    const styleEn = (style?.promptPart?.trim() || "").replace(/\btexture\b/gi, "").trim();

    // 4. گل‌های فرعی
    const secFlowerNames: string[] = [];
    const secFlowerEnParts: string[] = [];
    if (secColors && typeof secColors === "string") {
      for (const pair of secColors.split(",")) {
        const [fid, cid] = pair.split("-");
        if (isValidId(fid)) {
          const f = await prisma.flower.findUnique({ where: { id: Number(fid) } });
          const c = isValidId(cid)
            ? await prisma.flowerColor.findUnique({ where: { id: Number(cid) } })
            : null;
          if (f) {
            secFlowerNames.push(f.name + (c ? ` (${c.name})` : ""));
            secFlowerEnParts.push(
              [c?.promptPart?.trim(), f.promptPart?.trim() || f.name]
                .filter(Boolean)
                .join(" ")
            );
          }
        }
      }
    }

    // 5. فیلرها
    const fillerNames: string[] = [];
    const fillerEnParts: string[] = [];
    if (fillers && typeof fillers === "string") {
      const fillerIds = fillers.split(",").map(Number).filter((n) => n > 0);
      if (fillerIds.length > 0) {
        const fillerItems = await prisma.filler.findMany({
          where: { id: { in: fillerIds } },
        });
        for (const item of fillerItems) {
          fillerNames.push(item.name);
          fillerEnParts.push(item.promptPart?.trim() || item.name);
        }
      }
    }

    // 6. اکسسوری (کوتاه و پرقدرت!)
    let accName: string | null = null;
    let accShort = "";
    if (isValidId(accId)) {
      const acc = await prisma.accessory.findUnique({ where: { id: Number(accId) } });
      const accColor = isValidId(accColorId)
        ? await prisma.accessoryColor.findUnique({ where: { id: Number(accColorId) } })
        : null;
      if (acc) {
        accName = acc.name + (accColor ? ` (${accColor.name})` : "");
        const accColorEn = accColor?.promptPart?.trim() || "";
        const accEn = acc.promptPart?.trim() || acc.name;
        accShort = [accColorEn, accEn].filter(Boolean).join(" ");
      }
    }

    // 7. پرامپت فشرده (< ۶۰ کلمه) — بهینه برای سقف ۷۷ توکن SDXL!
    const parts: string[] = [];

    if (isBridal) {
      parts.push(
        `close-up photo of a dense bridal bouquet of ${stemCount} ${mainFlowerShort}`
      );
      if (secFlowerEnParts.length > 0) parts.push(`with ${secFlowerEnParts.join(" and ")}`);
      if (fillerEnParts.length > 0) parts.push(`and ${fillerEnParts.join(", ")}`);
      parts.push("held in cropped bride hands wearing white lace dress, no face");
      if (accShort) parts.push(`wrapped with a ${accShort}`);
    } else if (isBouquet) {
      parts.push(
        `close-up photo of a lush hand-tied bouquet of ${stemCount} ${mainFlowerShort}`
      );
      if (secFlowerEnParts.length > 0) parts.push(`with ${secFlowerEnParts.join(" and ")}`);
      if (fillerEnParts.length > 0) parts.push(`and ${fillerEnParts.join(", ")}`);
      if (styleEn) parts.push(`wrapped in ${styleEn}`);
      if (accShort) parts.push(`tied with a ${accShort}`);
      parts.push("held in cropped hands, no face");
    } else if (isStand) {
      parts.push(
        `full product photo of a tall luxury floral stand overflowing with ${stemCount} ${mainFlowerShort}`
      );
      if (secFlowerEnParts.length > 0) parts.push(`and ${secFlowerEnParts.join(", ")}`);
      if (fillerEnParts.length > 0) parts.push(`with ${fillerEnParts.join(", ")}`);
      parts.push(`on a ${[styleEn, shapeEn].filter(Boolean).join(" ")} stand, no people`);
      if (accShort) parts.push(`with a ${accShort}`);
    } else {
      // باکس یا سبد: حتماً open-top (بدون در!) + رنگ و تعداد گل در ابتدای جمله!
      const isBasket = catSlug.includes("basket") || catName.includes("سبد");
      const containerNoun = isBasket ? "woven basket" : "open-top flower box";
      parts.push(
        `lush dense dome of ${stemCount} ${mainFlowerShort} overflowing from a ${shapeEn} ${styleEn} ${containerNoun} (no lid)`
      );
      if (secFlowerEnParts.length > 0) parts.push(`mixed with ${secFlowerEnParts.join(" and ")}`);
      if (fillerEnParts.length > 0) parts.push(`with ${fillerEnParts.join(", ")}`);
      if (accShort) parts.push(`with a prominent ${accShort} bow tied around the front of the box`);
      parts.push("on a plain warm beige table, no people, no stand");
    }

    parts.push(studioStyle);
    const finalPrompt = parts.filter(Boolean).join(", ");

    // ذخیره آخرین پرامپت برای دیباگ در پنل ادمین
    await prisma.globalSettings.upsert({
      where: { key: "debug_last_prompt" },
      update: { value: finalPrompt },
      create: {
        key: "debug_last_prompt",
        value: finalPrompt,
        description: "آخرین پرامپت انگلیسی تولیدشده",
      },
    });

    return NextResponse.json({
      details: {
        category: category?.name,
        size: size?.name,
        shape: shape?.name,
        style: style?.name,
        mainFlower: mainFlowerDisplay,
        secondaryFlowers: secFlowerNames,
        fillers: fillerNames,
        accessory: accName,
      },
      sceneType: isBridal ? "bridal" : isBouquet ? "bouquet" : isStand ? "stand" : "container",
      finalPrompt,
      negativePrompt,
    });
  } catch (error) {
    console.error("Summary Error:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
