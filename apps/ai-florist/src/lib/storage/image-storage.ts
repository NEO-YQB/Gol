import crypto from "crypto";
import path from "path";
import { mkdir, writeFile } from "fs/promises";

export interface StoredImageResult {
  storageKey: string;
  imageUrl: string;
  driver: "s3" | "local";
}

function hmac(key: string | Buffer, data: string): Buffer {
  return crypto.createHmac("sha256", key).update(data, "utf8").digest();
}

function sha256Hex(data: Buffer | string): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

function getAmzDate(date = new Date()) {
  const iso = date.toISOString().replace(/[:-]|\.\d{3}/g, "");
  return {
    amzDate: iso,
    dateStamp: iso.slice(0, 8),
  };
}

function getS3Config() {
  const endpoint = process.env.S3_ENDPOINT?.replace(/\/+$/, "");
  const bucket = process.env.S3_BUCKET;
  const accessKey = process.env.S3_ACCESS_KEY;
  const secretKey = process.env.S3_SECRET_KEY;
  const region = process.env.S3_REGION || "us-east-1";
  const publicBaseUrl = process.env.S3_PUBLIC_BASE_URL?.replace(/\/+$/, "");

  if (!endpoint || !bucket || !accessKey || !secretKey) {
    return null;
  }

  return { endpoint, bucket, accessKey, secretKey, region, publicBaseUrl };
}

async function uploadToS3(
  buffer: Buffer,
  storageKey: string,
  contentType: string
): Promise<StoredImageResult | null> {
  const cfg = getS3Config();
  if (!cfg) return null;

  const { amzDate, dateStamp } = getAmzDate();
  const payloadHash = sha256Hex(buffer);

  const url = new URL(`${cfg.endpoint}/${cfg.bucket}/${storageKey}`);
  const host = url.host;
  const canonicalUri = url.pathname;
  const canonicalHeaders =
    `content-type:${contentType}\n` +
    `host:${host}\n` +
    `x-amz-acl:public-read\n` +
    `x-amz-content-sha256:${payloadHash}\n` +
    `x-amz-date:${amzDate}\n`;
  const signedHeaders = "content-type;host;x-amz-acl;x-amz-content-sha256;x-amz-date";

  const canonicalRequest = [
    "PUT",
    canonicalUri,
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const credentialScope = `${dateStamp}/${cfg.region}/s3/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmac(`AWS4${cfg.secretKey}`, dateStamp);
  const kRegion = hmac(kDate, cfg.region);
  const kService = hmac(kRegion, "s3");
  const kSigning = hmac(kService, "aws4_request");
  const signature = crypto
    .createHmac("sha256", kSigning)
    .update(stringToSign, "utf8")
    .digest("hex");

  const authorization =
    `AWS4-HMAC-SHA256 Credential=${cfg.accessKey}/${credentialScope}, ` +
    `SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const res = await fetch(url.toString(), {
    method: "PUT",
    headers: {
      "Content-Type": contentType,
      "x-amz-acl": "public-read",
      "x-amz-content-sha256": payloadHash,
      "x-amz-date": amzDate,
      Authorization: authorization,
    },
    body: new Uint8Array(buffer),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`S3 upload failed (${res.status}): ${errText.slice(0, 200)}`);
  }

  const imageUrl = cfg.publicBaseUrl
    ? `${cfg.publicBaseUrl}/${storageKey}`
    : `${cfg.endpoint}/${cfg.bucket}/${storageKey}`;

  return {
    storageKey,
    imageUrl,
    driver: "s3",
  };
}

function getJalaliYearMonth(date = new Date()): { year: string; month: string } {
  const formatter = new Intl.DateTimeFormat("en-US-u-ca-persian", {
    year: "numeric",
    month: "2-digit",
    timeZone: "Asia/Tehran",
  });
  const parts = formatter.formatToParts(date);
  const year = parts.find((p) => p.type === "year")?.value || String(date.getFullYear());
  const month = (parts.find((p) => p.type === "month")?.value || "01").padStart(2, "0");
  return { year, month };
}

/**
 * ذخیره تصویر ساخته‌شده در فضای ابری S3 (با پوشه‌بندی سال/ماه شمسی: ai-designs/1405/01/...)
 * و در غیر این صورت ذخیره محلی روی public/uploads/orders برای محیط توسعه/تست.
 */
export async function storeGeneratedImage(
  buffer: Buffer,
  options: { imageId: string; sessionId: string; attemptNumber: number; ext?: string }
): Promise<StoredImageResult> {
  const ext = options.ext || "webp";
  const { year, month } = getJalaliYearMonth();
  const safeSession = options.sessionId.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32) || "session";
  const filename = `${options.imageId}-try${options.attemptNumber}.${ext}`;
  const storageKey = `ai-designs/${year}/${month}/${safeSession}/${filename}`;

  const s3Result = await uploadToS3(buffer, storageKey, `image/${ext}`);
  if (s3Result) return s3Result;

  const uploadDir = path.join(process.cwd(), "public", "uploads", "orders", year, month, safeSession);
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, filename), buffer);

  return {
    storageKey,
    imageUrl: `/api/uploads/orders/${year}/${month}/${safeSession}/${filename}`,
    driver: "local",
  };
}
