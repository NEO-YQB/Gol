import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

export const dynamic = "force-dynamic";
const prisma = new PrismaClient();

const DEFAULT_NEGATIVE_PROMPT =
  "full body portrait, woman standing, fashion model, floppy hat, giant pillar, tall pedestal column, " +
  "floor stand, marble hall, columns, busy background, face in focus, looking at camera, " +
  "cartoon, anime, illustration, painting, 3d render, cgi, plastic flowers, fake flowers, " +
  "deformed hands, extra fingers, missing fingers, mutated hands, bad anatomy, " +
  "blurry, low quality, lowres, watermark, text, logo, signature, oversaturated, harsh flash";

const DEFAULT_STUDIO_STYLE =
  "minimalist luxury studio product photography, clean plain warm nude cream seamless backdrop, " +
  "soft diffused natural side daylight, subtle gentle contact shadow, " +
  "sharp crisp petal textures, rich natural colors, photorealistic, high detail, shot on 85mm lens";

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

    // 1. خواندن تنظیمات پایه (در صورت وجود)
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

    // 3. تشخیص قالب صحنه (دسته گل عروس / دسته گل / باکس یا سبد)
    const catSlug = (category?.slug || "").toLowerCase();
    const catName = category?.name || "";
    const isBridal =
      catSlug.includes("bridal") ||
      catSlug.includes("bride") ||
      catName.includes("عروس");
    const isBouquet =
      catSlug.includes("bouquet") || catName.includes("دسته");
    const isStand =
      catSlug.includes("stand") || catName.includes("استند") || catName.includes("تاج");

    const promptParts: string[] = [];

    // اسلات ۱: نوع محصول + فرم + ابعاد واقعی (محصول محور اصلی عکس!)
    const productEn = category?.promptPart?.trim() || "luxury floral arrangement";
    const sizeRaw = (size?.promptPart || "").trim().toLowerCase();
    const sizeLabel = sizeRaw.includes("huge") || sizeRaw.includes("grand")
      ? "generous full tabletop"
      : sizeRaw || "medium";
    const shapeEn = shape?.promptPart?.trim() || "";
    const styleEn = style?.promptPart?.trim() || "";

    if (isBridal) {
      promptParts.push(
        `tight close-up product photograph of a ${sizeLabel} bridal bouquet (${productEn}) filling 70% of the frame, gently held in cropped bride's hands only (no face visible), delicate white lace wedding dress softly blurred behind`
      );
    } else if (isBouquet) {
      promptParts.push(
        `close-up product photograph of a ${sizeLabel} ${productEn} filling 70% of the frame, neatly wrapped in luxury paper, gently held by cropped hands only (no face visible) against a clean neutral dress`
      );
    } else if (isStand) {
      const standDesc = [styleEn, shapeEn, productEn].filter(Boolean).join(", ");
      promptParts.push(
        `centered product photograph of a luxury tall floor floral stand arrangement (${standDesc}) filling 75% of the frame, no people, clean studio backdrop`
      );
    } else {
      // باکس گل یا سبد گل: نمای محصول‌محور روی میز (بدون آدم و بدون ستون بلند!)
      const boxDesc = [styleEn, shapeEn, "tabletop floral hatbox"].filter(Boolean).join(", ");
      promptParts.push(
        `centered hero product photograph of a ${sizeLabel} ${boxDesc} filling 70% of the frame, realistic compact box height about 25 to 35 cm, resting directly on a clean matte warm beige tabletop, no people, no stand, no pillar`
      );
    }

    promptParts.push("arranged with a rounded dome of compact, fresh, densely packed blooms");

    // اسلات ۲: گل اصلی (تأکید قوی)
    let mainFlowerDisplay = "";
    if (mainFlower) {
      mainFlowerDisplay = mainFlower.name + (mainColor ? ` (${mainColor.name})` : "");
      const mainColorEn = mainColor?.promptPart?.trim() || "";
      const mainFlowerEn = mainFlower.promptPart?.trim() || mainFlower.name;
      promptParts.push(
        `filled predominantly with lush ${[mainColorEn, mainFlowerEn].filter(Boolean).join(" ")}, visible fresh green leaves tucked neatly around the rim`
      );
    }

    // اسلات ۳: گل‌های فرعی
    const secFlowerNames: string[] = [];
    const secFlowerEnParts: string[] = [];
    if (secColors && typeof secColors === "string") {
      const secPairs = secColors.split(",");
      for (const pair of secPairs) {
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
    if (secFlowerEnParts.length > 0) {
      promptParts.push(
        `accented with smaller clusters of ${secFlowerEnParts.join(" and ")}`
      );
    }

    // اسلات ۴: فیلر و برگ‌آرایی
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
    if (fillerEnParts.length > 0) {
      promptParts.push(`with delicate ${fillerEnParts.join(" and ")} filler foliage`);
    }

    // اسلات ۵: اکسسوری (تأکید صریح تا روبان حتماً دیده شود!)
    let accName: string | null = null;
    if (isValidId(accId)) {
      const acc = await prisma.accessory.findUnique({ where: { id: Number(accId) } });
      const accColor = isValidId(accColorId)
        ? await prisma.accessoryColor.findUnique({ where: { id: Number(accColorId) } })
        : null;
      if (acc) {
        accName = acc.name + (accColor ? ` (${accColor.name})` : "");
        const accColorEn = accColor?.promptPart?.trim() || "";
        const accEn = acc.promptPart?.trim() || acc.name;
        promptParts.push(
          `clearly featuring a ${[accColorEn, accEn].filter(Boolean).join(" ")} wrapped around the front of the box in a neat visible bow`
        );
      }
    }

    // اسلات ۶: نورپردازی و استایل استودیویی تمیز
    promptParts.push(studioStyle);

    const finalPrompt = promptParts.filter(Boolean).join(", ");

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
