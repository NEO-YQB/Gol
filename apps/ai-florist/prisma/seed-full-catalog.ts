import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

type ColorDef = { name: string; promptPart: string; hexCode: string };

const CATEGORY_TREE: Array<{
  name: string;
  slug: string;
  promptPart: string;
  sizes: Array<{
    name: string;
    flowerCount: number;
    promptPart: string;
    shapes: Array<{
      name: string;
      promptPart: string;
      styles: Array<{ name: string; promptPart: string; colorCode: string }>;
    }>;
  }>;
}> = [
  {
    name: "باکس گل",
    slug: "flower-box",
    promptPart: "luxury tabletop floral hatbox",
    sizes: [
      {
        name: "کوچک",
        flowerCount: 15,
        promptPart: "compact small tabletop",
        shapes: [
          {
            name: "دایره",
            promptPart: "round cylindrical box",
            styles: [
              { name: "مرمری سفید", promptPart: "white marble finish", colorCode: "#F4F4F2" },
              { name: "مشکی مات", promptPart: "matte black cardboard", colorCode: "#1C1C1E" },
              { name: "مخملی قرمز", promptPart: "deep red velvet", colorCode: "#8B1E24" },
              { name: "مخملی کرم", promptPart: "warm cream velvet", colorCode: "#EFE6D8" },
              { name: "صورتی پاستلی", promptPart: "soft blush pink matte", colorCode: "#F2CDD4" },
            ],
          },
          {
            name: "قلب",
            promptPart: "heart-shaped box",
            styles: [
              { name: "مخملی قرمز", promptPart: "deep red velvet", colorCode: "#8B1E24" },
              { name: "مشکی مات", promptPart: "matte black velvet", colorCode: "#1C1C1E" },
              { name: "سفید صدفی", promptPart: "pearl white matte", colorCode: "#FAF8F5" },
            ],
          },
        ],
      },
      {
        name: "متوسط",
        flowerCount: 25,
        promptPart: "medium balanced tabletop",
        shapes: [
          {
            name: "دایره",
            promptPart: "round cylindrical box",
            styles: [
              { name: "مرمری سفید", promptPart: "white marble finish", colorCode: "#F4F4F2" },
              { name: "مشکی مات", promptPart: "matte black cardboard", colorCode: "#1C1C1E" },
              { name: "مخملی قرمز", promptPart: "deep red velvet", colorCode: "#8B1E24" },
              { name: "مخملی کرم", promptPart: "warm cream velvet", colorCode: "#EFE6D8" },
              { name: "چوبی طبیعی", promptPart: "natural light wood", colorCode: "#B88A5A" },
            ],
          },
          {
            name: "مربع",
            promptPart: "square box",
            styles: [
              { name: "مشکی مات", promptPart: "matte black finish", colorCode: "#1C1C1E" },
              { name: "سفید مات", promptPart: "clean matte white", colorCode: "#F9F9F7" },
              { name: "چوبی طبیعی", promptPart: "natural wood box", colorCode: "#B88A5A" },
            ],
          },
          {
            name: "قلب",
            promptPart: "heart-shaped box",
            styles: [
              { name: "مخملی قرمز", promptPart: "deep red velvet", colorCode: "#8B1E24" },
              { name: "مخملی مشکی", promptPart: "matte black velvet", colorCode: "#1C1C1E" },
              { name: "صورتی پاستلی", promptPart: "blush pink velvet", colorCode: "#F2CDD4" },
            ],
          },
        ],
      },
      {
        name: "بزرگ",
        flowerCount: 45,
        promptPart: "generous full tabletop",
        shapes: [
          {
            name: "دایره",
            promptPart: "round cylindrical box",
            styles: [
              { name: "مرمری سفید", promptPart: "white marble finish", colorCode: "#F4F4F2" },
              { name: "مشکی مات", promptPart: "matte black velvet", colorCode: "#1C1C1E" },
              { name: "مخملی قرمز", promptPart: "deep red velvet", colorCode: "#8B1E24" },
              { name: "چوبی طبیعی", promptPart: "natural light wood", colorCode: "#B88A5A" },
            ],
          },
          {
            name: "قلب",
            promptPart: "heart-shaped box",
            styles: [
              { name: "مخملی قرمز", promptPart: "deep red velvet", colorCode: "#8B1E24" },
              { name: "مشکی مات", promptPart: "matte black velvet", colorCode: "#1C1C1E" },
            ],
          },
          {
            name: "مستطیل",
            promptPart: "wide rectangular box",
            styles: [
              { name: "چوبی طبیعی", promptPart: "natural wood box", colorCode: "#B88A5A" },
              { name: "مرمری سفید", promptPart: "white marble finish", colorCode: "#F4F4F2" },
              { name: "مشکی مات", promptPart: "matte black finish", colorCode: "#1C1C1E" },
            ],
          },
        ],
      },
    ],
  },
  {
    name: "دسته گل",
    slug: "bouquet",
    promptPart: "hand-tied luxury bouquet",
    sizes: [
      {
        name: "کوچک",
        flowerCount: 12,
        promptPart: "compact small",
        shapes: [
          {
            name: "گرد کلاسیک",
            promptPart: "classic round dome",
            styles: [
              { name: "کاغذ کره‌ای کرم", promptPart: "layered cream Korean wrapping paper", colorCode: "#F3EBDD" },
              { name: "کاغذ کرافت", promptPart: "rustic kraft paper wrap", colorCode: "#C49A6C" },
              { name: "کاغذ مشکی مات", promptPart: "matte black designer wrapping paper", colorCode: "#222222" },
              { name: "کاغذ صورتی ملایم", promptPart: "soft pastel pink Korean paper", colorCode: "#F3D1DA" },
            ],
          },
        ],
      },
      {
        name: "متوسط",
        flowerCount: 25,
        promptPart: "medium full",
        shapes: [
          {
            name: "گرد کلاسیک",
            promptPart: "classic round dome",
            styles: [
              { name: "کاغذ کره‌ای کرم", promptPart: "layered cream Korean wrapping paper", colorCode: "#F3EBDD" },
              { name: "کاغذ مشکی مات", promptPart: "matte black designer wrapping paper", colorCode: "#222222" },
              { name: "پارچه کتان / توری", promptPart: "natural linen and soft tulle wrap", colorCode: "#E8E0D5" },
            ],
          },
          {
            name: "بلند یک‌طرفه",
            promptPart: "tall one-sided presentation",
            styles: [
              { name: "کاغذ کره‌ای کرم", promptPart: "layered cream Korean wrapping paper", colorCode: "#F3EBDD" },
              { name: "کاغذ کرافت", promptPart: "rustic kraft paper wrap", colorCode: "#C49A6C" },
            ],
          },
        ],
      },
      {
        name: "بزرگ",
        flowerCount: 45,
        promptPart: "lush oversized",
        shapes: [
          {
            name: "گرد کلاسیک",
            promptPart: "classic round dome",
            styles: [
              { name: "کاغذ کره‌ای کرم", promptPart: "layered cream Korean wrapping paper", colorCode: "#F3EBDD" },
              { name: "کاغذ مشکی مات", promptPart: "matte black designer wrapping paper", colorCode: "#222222" },
              { name: "کاغذ صورتی ملایم", promptPart: "soft blush Korean paper", colorCode: "#F3D1DA" },
            ],
          },
        ],
      },
    ],
  },
  {
    name: "دسته گل عروس",
    slug: "bridal-bouquet",
    promptPart: "romantic bridal wedding bouquet",
    sizes: [
      {
        name: "ظریف",
        flowerCount: 18,
        promptPart: "delicate petite",
        shapes: [
          {
            name: "گرد اروپایی",
            promptPart: "classic European round hand-tied",
            styles: [
              { name: "روبان ساتن سفید", promptPart: "wrapped stems with white satin ribbon", colorCode: "#FFFFFF" },
              { name: "روبان ابریشمی عاجی", promptPart: "trailing ivory silk ribbon", colorCode: "#F5EFE0" },
            ],
          },
        ],
      },
      {
        name: "متوسط",
        flowerCount: 28,
        promptPart: "medium balanced",
        shapes: [
          {
            name: "گرد اروپایی",
            promptPart: "classic European round hand-tied",
            styles: [
              { name: "روبان ساتن سفید", promptPart: "wrapped stems with white satin ribbon", colorCode: "#FFFFFF" },
              { name: "روبان ابریشمی عاجی", promptPart: "trailing ivory silk ribbon", colorCode: "#F5EFE0" },
            ],
          },
          {
            name: "آبشاری",
            promptPart: "graceful cascading teardrop",
            styles: [
              { name: "روبان ابریشمی عاجی", promptPart: "trailing ivory silk ribbon", colorCode: "#F5EFE0" },
            ],
          },
        ],
      },
      {
        name: "مجلل",
        flowerCount: 40,
        promptPart: "lush full",
        shapes: [
          {
            name: "آزاد مدرن",
            promptPart: "organic garden-style loose",
            styles: [
              { name: "روبان ابریشمی عاجی", promptPart: "flowing ivory silk ribbon", colorCode: "#F5EFE0" },
              { name: "روبان ساتن سفید", promptPart: "white satin ribbon wrap", colorCode: "#FFFFFF" },
            ],
          },
        ],
      },
    ],
  },
  {
    name: "سبد گل",
    slug: "flower-basket",
    promptPart: "woven floral basket arrangement",
    sizes: [
      {
        name: "متوسط",
        flowerCount: 25,
        promptPart: "medium full tabletop",
        shapes: [
          {
            name: "گرد دسته‌دار",
            promptPart: "round wicker basket with handle",
            styles: [
              { name: "حصیری روشن", promptPart: "light natural woven rattan", colorCode: "#D2B48C" },
              { name: "حصیری تیره", promptPart: "dark rustic woven wicker", colorCode: "#6E4E37" },
              { name: "سفید رنگ‌شده", promptPart: "white painted wicker basket", colorCode: "#F5F5F0" },
            ],
          },
        ],
      },
      {
        name: "بزرگ",
        flowerCount: 45,
        promptPart: "generous lush tabletop",
        shapes: [
          {
            name: "بیضی دسته‌دار",
            promptPart: "wide oval woven basket with arched handle",
            styles: [
              { name: "حصیری روشن", promptPart: "light natural woven rattan", colorCode: "#D2B48C" },
              { name: "حصیری تیره", promptPart: "dark rustic woven wicker", colorCode: "#6E4E37" },
            ],
          },
        ],
      },
    ],
  },
  {
    name: "استند گل",
    slug: "flower-stand",
    promptPart: "luxury standing floral display",
    sizes: [
      {
        name: "یک‌طبقه",
        flowerCount: 40,
        promptPart: "single-tier tall",
        shapes: [
          {
            name: "عمودی",
            promptPart: "vertical pedestal arrangement",
            styles: [
              { name: "استند طلایی مینیمال", promptPart: "brushed gold minimalist metal stand", colorCode: "#C9A24B" },
              { name: "استند مشکی مات", promptPart: "matte black metal frame stand", colorCode: "#1E1E1E" },
            ],
          },
        ],
      },
      {
        name: "دوطبقه مجلل",
        flowerCount: 70,
        promptPart: "grand two-tier",
        shapes: [
          {
            name: "حلقه‌ای",
            promptPart: "circular wreath floral stand",
            styles: [
              { name: "استند طلایی مینیمال", promptPart: "brushed gold minimalist metal stand", colorCode: "#C9A24B" },
              { name: "استند چوبی", promptPart: "natural wooden easel stand", colorCode: "#A67C52" },
            ],
          },
        ],
      },
    ],
  },
];

const FLOWERS: Array<{
  name: string;
  promptPart: string;
  isMain: boolean;
  isSecondary: boolean;
  colors: ColorDef[];
}> = [
  {
    name: "رز هلندی",
    promptPart: "dutch rose flowers",
    isMain: true,
    isSecondary: true,
    colors: [
      { name: "قرمز آتشین", promptPart: "deep vibrant red", hexCode: "#C62828" },
      { name: "سفید صدفی", promptPart: "pearl white", hexCode: "#FAFAFA" },
      { name: "صورتی ملایم", promptPart: "soft blush pink", hexCode: "#F4A6B8" },
      { name: "کرم شامپاینی", promptPart: "warm champagne cream", hexCode: "#F0DEC4" },
      { name: "زرد", promptPart: "sunny yellow", hexCode: "#F5C518" },
      { name: "هلویی", promptPart: "soft peach", hexCode: "#F5B08E" },
      { name: "مشکی مخملی", promptPart: "ultra dark burgundy-black", hexCode: "#2A0F14" },
    ],
  },
  {
    name: "ارکیده",
    promptPart: "phalaenopsis orchid blooms",
    isMain: true,
    isSecondary: true,
    colors: [
      { name: "سفید", promptPart: "pure white", hexCode: "#FFFFFF" },
      { name: "بنفش", promptPart: "royal purple", hexCode: "#7B3F9E" },
      { name: "صورتی", promptPart: "magenta pink", hexCode: "#D65A84" },
    ],
  },
  {
    name: "لیلیوم",
    promptPart: "oriental lily flowers",
    isMain: true,
    isSecondary: true,
    colors: [
      { name: "سفید", promptPart: "pure white", hexCode: "#FFFFFF" },
      { name: "صورتی", promptPart: "soft pink", hexCode: "#F199B5" },
      { name: "نارنجی", promptPart: "warm orange", hexCode: "#E67E22" },
    ],
  },
  {
    name: "داوودی",
    promptPart: "fluffy chrysanthemum flowers",
    isMain: true,
    isSecondary: true,
    colors: [
      { name: "سفید", promptPart: "crisp white", hexCode: "#FFFFFF" },
      { name: "زرد", promptPart: "bright yellow", hexCode: "#F4D03F" },
      { name: "صورتی", promptPart: "pastel pink", hexCode: "#F2B6C6" },
      { name: "بنفش", promptPart: "lavender purple", hexCode: "#9B72CF" },
    ],
  },
  {
    name: "ژربرا",
    promptPart: "gerbera daisy flowers",
    isMain: true,
    isSecondary: true,
    colors: [
      { name: "قرمز", promptPart: "bright red", hexCode: "#D32F2F" },
      { name: "نارنجی", promptPart: "vivid orange", hexCode: "#F57C00" },
      { name: "زرد", promptPart: "bright yellow", hexCode: "#FBC02D" },
      { name: "صورتی", promptPart: "rose pink", hexCode: "#EC407A" },
      { name: "سفید", promptPart: "clean white", hexCode: "#FFFFFF" },
    ],
  },
  {
    name: "آفتاب‌گردان",
    promptPart: "fresh bright sunflower blooms",
    isMain: true,
    isSecondary: true,
    colors: [{ name: "زرد طلایی", promptPart: "golden yellow", hexCode: "#F4B400" }],
  },
  {
    name: "آنتوریوم",
    promptPart: "glossy anthurium flowers",
    isMain: true,
    isSecondary: true,
    colors: [
      { name: "قرمز", promptPart: "rich red", hexCode: "#B71C1C" },
      { name: "سفید", promptPart: "ivory white", hexCode: "#F8F8F6" },
      { name: "سبز", promptPart: "fresh lime green", hexCode: "#7CB342" },
    ],
  },
  {
    name: "گلایول",
    promptPart: "tall gladiolus blooms",
    isMain: true,
    isSecondary: true,
    colors: [
      { name: "سفید", promptPart: "white", hexCode: "#FFFFFF" },
      { name: "صورتی", promptPart: "soft pink", hexCode: "#F48FB1" },
      { name: "قرمز", promptPart: "crimson red", hexCode: "#C62828" },
      { name: "بنفش", promptPart: "purple", hexCode: "#8E24AA" },
    ],
  },
  {
    name: "لیسانتیوس",
    promptPart: "delicate ruffled lisianthus flowers",
    isMain: true,
    isSecondary: true,
    colors: [
      { name: "سفید", promptPart: "ivory white", hexCode: "#FAF9F6" },
      { name: "صورتی پاستلی", promptPart: "pastel blush pink", hexCode: "#F4C2C2" },
      { name: "یاسی", promptPart: "soft lilac", hexCode: "#C8A2C8" },
      { name: "کرم", promptPart: "soft cream", hexCode: "#F5EBDC" },
    ],
  },
  {
    name: "بابونه",
    promptPart: "tiny wild chamomile daisy flowers",
    isMain: false,
    isSecondary: true,
    colors: [{ name: "سفید و زرد", promptPart: "white petals with yellow center", hexCode: "#FFFDF5" }],
  },
  {
    name: "لاله",
    promptPart: "fresh closed-cup tulip flowers",
    isMain: true,
    isSecondary: true,
    colors: [
      { name: "قرمز", promptPart: "classic red", hexCode: "#C62828" },
      { name: "سفید", promptPart: "pure white", hexCode: "#FFFFFF" },
      { name: "صورتی", promptPart: "soft pink", hexCode: "#F48FB1" },
      { name: "زرد", promptPart: "bright yellow", hexCode: "#FDD835" },
      { name: "بنفش", promptPart: "deep purple", hexCode: "#6A1B9A" },
    ],
  },
  {
    name: "پیونی",
    promptPart: "lush layered peony flowers",
    isMain: true,
    isSecondary: true,
    colors: [
      { name: "صورتی ملایم", promptPart: "soft blush pink", hexCode: "#F4B6C2" },
      { name: "سفید", promptPart: "creamy white", hexCode: "#FCFBF7" },
      { name: "مرجانی", promptPart: "coral pink", hexCode: "#E87A6A" },
    ],
  },
];

const FILLERS: Array<{ name: string; promptPart: string }> = [
  { name: "ژیپسوفیلیا", promptPart: "delicate white baby's breath gypsophila" },
  { name: "اکالیپتوس", promptPart: "fresh silver dollar eucalyptus leaves" },
  { name: "روسکوس (شمشاد)", promptPart: "glossy green ruscus foliage" },
  { name: "برگ مونسترا / پالم", promptPart: "tropical green monstera and palm leaves" },
  { name: "سرخس", promptPart: "soft delicate green fern fronds" },
  { name: "لاوندر", promptPart: "aromatic purple lavender sprigs" },
];

const ACCESSORIES: Array<{ name: string; promptPart: string; colors: ColorDef[] }> = [
  {
    name: "روبان ساتن",
    promptPart: "satin ribbon bow",
    colors: [
      { name: "قرمز", promptPart: "rich red", hexCode: "#B71C1C" },
      { name: "طلایی", promptPart: "champagne gold", hexCode: "#C9A24B" },
      { name: "سفید", promptPart: "ivory white", hexCode: "#FFFFFF" },
      { name: "کرم", promptPart: "warm cream", hexCode: "#F0E6D2" },
      { name: "مشکی", promptPart: "matte black", hexCode: "#1C1C1E" },
      { name: "صورتی", promptPart: "soft pink", hexCode: "#F2A6B8" },
    ],
  },
  {
    name: "کارت تبریک",
    promptPart: "minimalist blank greeting card tucked gently",
    colors: [
      { name: "کرم", promptPart: "warm cream", hexCode: "#F5EFE0" },
      { name: "سفید", promptPart: "crisp white", hexCode: "#FFFFFF" },
      { name: "طلایی", promptPart: "gold-foil edged", hexCode: "#D4AF37" },
    ],
  },
  {
    name: "پروانه تزئینی",
    promptPart: "delicate decorative butterfly accents",
    colors: [
      { name: "طلایی", promptPart: "metallic gold", hexCode: "#D4AF37" },
      { name: "نقره‌ای", promptPart: "silver", hexCode: "#C0C0C0" },
      { name: "سفید", promptPart: "pearl white", hexCode: "#FAFAFA" },
    ],
  },
  {
    name: "تاپر تزئینی",
    promptPart: "minimalist acrylic decorative topper",
    colors: [
      { name: "طلایی", promptPart: "mirror gold", hexCode: "#D4AF37" },
      { name: "نقره‌ای", promptPart: "mirror silver", hexCode: "#C0C0C0" },
    ],
  },
  {
    name: "مروارید تزئینی",
    promptPart: "subtle pearl decorative pins",
    colors: [
      { name: "سفید مرواریدی", promptPart: "pearl white", hexCode: "#F8F6F2" },
      { name: "طلایی", promptPart: "soft gold", hexCode: "#D4AF37" },
    ],
  },
  {
    name: "توری تزئینی",
    promptPart: "delicate layered tulle trim",
    colors: [
      { name: "سفید", promptPart: "sheer white", hexCode: "#FFFFFF" },
      { name: "کرم", promptPart: "soft cream", hexCode: "#F5EFE0" },
      { name: "صورتی ملایم", promptPart: "blush pink", hexCode: "#F4C2C2" },
    ],
  },
];

async function main() {
  console.log("Seeding full Golino AI Florist catalog...");

  const allCategories = [];

  for (const catDef of CATEGORY_TREE) {
    const category = await prisma.category.upsert({
      where: { slug: catDef.slug },
      update: { name: catDef.name, promptPart: catDef.promptPart, isActive: true },
      create: {
        name: catDef.name,
        slug: catDef.slug,
        promptPart: catDef.promptPart,
        basePrice: 0,
        isActive: true,
      },
    });
    allCategories.push(category);

    for (const sizeDef of catDef.sizes) {
      let size = await prisma.size.findFirst({
        where: { categoryId: category.id, name: sizeDef.name },
      });
      if (!size) {
        size = await prisma.size.create({
          data: {
            categoryId: category.id,
            name: sizeDef.name,
            flowerCount: sizeDef.flowerCount,
            promptPart: sizeDef.promptPart,
            priceModifier: 0,
          },
        });
      }

      for (const shapeDef of sizeDef.shapes) {
        let shape = await prisma.shape.findFirst({
          where: { sizeId: size.id, name: shapeDef.name },
        });
        if (!shape) {
          shape = await prisma.shape.create({
            data: {
              sizeId: size.id,
              name: shapeDef.name,
              promptPart: shapeDef.promptPart,
            },
          });
        }

        for (const styleDef of shapeDef.styles) {
          const existingStyle = await prisma.containerStyle.findFirst({
            where: { shapeId: shape.id, name: styleDef.name },
          });
          if (!existingStyle) {
            await prisma.containerStyle.create({
              data: {
                shapeId: shape.id,
                name: styleDef.name,
                promptPart: styleDef.promptPart,
                colorCode: styleDef.colorCode,
                priceModifier: 0,
                isActive: true,
              },
            });
          }
        }
      }
    }
  }
  console.log(`Categories ready: ${allCategories.length}`);

  const connectAllCats = allCategories.map((c) => ({ id: c.id }));

  for (const flowerDef of FLOWERS) {
    let flower = await prisma.flower.findFirst({ where: { name: flowerDef.name } });
    if (!flower) {
      flower = await prisma.flower.create({
        data: {
          name: flowerDef.name,
          promptPart: flowerDef.promptPart,
          pricePerStem: 0,
          isMain: flowerDef.isMain,
          isSecondary: flowerDef.isSecondary,
          sendImage: false,
          categories: { connect: connectAllCats },
        },
      });
    } else {
      await prisma.flower.update({
        where: { id: flower.id },
        data: {
          promptPart: flowerDef.promptPart,
          isMain: flowerDef.isMain,
          isSecondary: flowerDef.isSecondary,
          categories: { connect: connectAllCats },
        },
      });
    }

    for (const colorDef of flowerDef.colors) {
      const existingColor = await prisma.flowerColor.findFirst({
        where: { flowerId: flower.id, name: colorDef.name },
      });
      if (!existingColor) {
        await prisma.flowerColor.create({
          data: {
            flowerId: flower.id,
            name: colorDef.name,
            promptPart: colorDef.promptPart,
            hexCode: colorDef.hexCode,
          },
        });
      }
    }
  }
  console.log(`Flowers ready: ${FLOWERS.length}`);

  for (const fillerDef of FILLERS) {
    const existing = await prisma.filler.findFirst({ where: { name: fillerDef.name } });
    if (!existing) {
      await prisma.filler.create({
        data: {
          name: fillerDef.name,
          promptPart: fillerDef.promptPart,
          price: 0,
          sendImage: false,
        },
      });
    }
  }
  console.log(`Fillers ready: ${FILLERS.length}`);

  for (const accDef of ACCESSORIES) {
    let acc = await prisma.accessory.findFirst({ where: { name: accDef.name } });
    if (!acc) {
      acc = await prisma.accessory.create({
        data: {
          name: accDef.name,
          promptPart: accDef.promptPart,
          price: 0,
          sendImage: false,
        },
      });
    }

    for (const colorDef of accDef.colors) {
      const existingColor = await prisma.accessoryColor.findFirst({
        where: { accessoryId: acc.id, name: colorDef.name },
      });
      if (!existingColor) {
        await prisma.accessoryColor.create({
          data: {
            accessoryId: acc.id,
            name: colorDef.name,
            promptPart: colorDef.promptPart,
            hexCode: colorDef.hexCode,
          },
        });
      }
    }
  }
  console.log(`Accessories ready: ${ACCESSORIES.length}`);
  console.log("Full Golino AI Florist catalog seeded successfully!");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
