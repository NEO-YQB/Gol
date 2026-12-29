import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

export const dynamic = "force-dynamic";
const prisma = new PrismaClient();

const DEFAULT_NEGATIVE_PROMPT =
  "cartoon, anime, illustration, painting, 3d render, cgi, plastic flowers, fake flowers, " +
  "deformed hands, extra fingers, missing fingers, mutated hands, bad anatomy, " +
  "blurry, low quality, lowres, watermark, text, logo, signature, oversaturated, harsh flash";

const DEFAULT_STUDIO_STYLE =
  "editorial studio photography, soft diffused natural daylight, clean warm nude cream backdrop, " +
  "sharp crisp petal textures, natural realistic flower proportions, strong color contrast between flowers and outfit, " +
  "primary focus on the flowers, shallow depth of field, photorealistic, high detail, shot on 85mm lens";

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

    const promptParts: string[] = [];

    // اسلات ۱ و ۲: نوع محصول + سایز + تراکم + صحنه
    const productEn = category?.promptPart?.trim() || "a luxury floral arrangement";
    const sizeEn = size?.promptPart?.trim() || "medium size";
    const shapeEn = shape?.promptPart?.trim() || "";
    const styleEn = style?.promptPart?.trim() || "";

    if (isBridal) {
      promptParts.push(
        `close-up photograph of a ${sizeEn} bridal bouquet (${productEn}) gently held in a bride's hands, wearing a delicate white lace wedding dress, soft romantic vibe, focus strictly on the flowers`
      );
    } else if (isBouquet) {
      promptParts.push(
        `a ${sizeEn} ${productEn} neatly wrapped and held gracefully in the hands of a stylish woman wearing a floppy hat and matching neutral long dress, focus primarily on the flowers`
      );
    } else {
      const containerDesc = [styleEn, shapeEn, productEn].filter(Boolean).join(", ");
      promptParts.push(
        `a ${sizeEn} ${containerDesc} placed on a minimalist pedestal stand next to a stylish woman wearing a floppy hat and matching neutral long dress, focus primarily on the flowers`
      );
    }

    promptParts.push("compact, full, densely packed fresh blooms with crisp petals");

    // اسلات ۳: گل اصلی (تأکید بر سهم غالب)
    let mainFlowerDisplay = "";
    if (mainFlower) {
      mainFlowerDisplay = mainFlower.name + (mainColor ? ` (${mainColor.name})` : "");
      const mainColorEn = mainColor?.promptPart?.trim() || "";
      const mainFlowerEn = mainFlower.promptPart?.trim() || mainFlower.name;
      promptParts.push(
        `dominated by ${[mainColorEn, mainFlowerEn].filter(Boolean).join(" ")} (about 65% of the arrangement)`
      );
    }

    // اسلات ۴: گل‌های فرعی (تأکید بر سهم کمتر)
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
        `accented with smaller clusters of ${secFlowerEnParts.join(" and ")} (about 25% of the arrangement)`
      );
    }

    // اسلات ۵: فیلر و برگ‌آرایی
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
      promptParts.push(`softly filled with ${fillerEnParts.join(" and ")} as fresh foliage filler`);
    }

    // اسلات ۶: اکسسوری
    let accName: string | null = null;
    if (isValidId(accId)) {
      const acc = await prisma.accessory.findUnique({ where: { id: Number(accId) } });
      const accColor = isValidId(accColorId)
        ? await prisma.accessoryColor.findUnique({ where: { id: Number(accColorId) } })
        : null;
      if (acc) {
        accName = acc.name + (accColor ? ` (${accColor.name})` : "");
        const accEn = [accColor?.promptPart?.trim(), acc.promptPart?.trim() || acc.name]
          .filter(Boolean)
          .join(" ");
        promptParts.push(`finished with ${accEn}`);
      }
    }

    // اسلات ۷: نورپردازی و استایل دوربین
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
      sceneType: isBridal ? "bridal" : isBouquet ? "bouquet" : "container",
      finalPrompt,
      negativePrompt,
    });
  } catch (error) {
    console.error("Summary Error:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
