import {
  ImageGenerationInput,
  ImageGenerationResult,
  ImageGeneratorProvider,
  WorkerHealthResult,
} from "./types";

export interface ColabProviderConfig {
  workerUrl: string;
  apiKey?: string;
  defaultModel?: string;
  timeoutMs?: number;
}

export class ColabImageGeneratorProvider implements ImageGeneratorProvider {
  readonly name = "colab";
  private readonly baseUrl: string;
  private readonly apiKey: string;
  private readonly defaultModel: string;
  private readonly timeoutMs: number;

  constructor(config: ColabProviderConfig) {
    this.baseUrl = (config.workerUrl || "").replace(/\/+$/, "");
    this.apiKey = config.apiKey || "";
    this.defaultModel = config.defaultModel || "SG161222/RealVisXL_V4.0";
    this.timeoutMs = config.timeoutMs ?? 90_000;
  }

  async generateImage(input: ImageGenerationInput): Promise<ImageGenerationResult> {
    if (!this.baseUrl) {
      throw new Error("آدرس ورکر GPU (gpu_worker_url) تنظیم نشده است.");
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const res = await fetch(`${this.baseUrl}/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(this.apiKey ? { "X-API-Key": this.apiKey } : {}),
        },
        body: JSON.stringify({
          prompt: input.prompt,
          negative_prompt: input.negativePrompt,
          width: input.width ?? 896,
          height: input.height ?? 1152,
          steps: input.steps ?? 28,
          guidance_scale: input.guidanceScale ?? 5.5,
          seed: input.seed,
          guide_image_base64: input.guideImageBase64 ?? null,
        }),
        signal: controller.signal,
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (res.status === 401) {
          throw new Error("کلید امنیتی ورکر GPU نامعتبر است.");
        }
        throw new Error(
          data?.detail || data?.error || `خطای ورکر GPU (کد ${res.status})`
        );
      }

      if (!data?.image_base64) {
        throw new Error("پاسخ ورکر GPU فاقد تصویر بود.");
      }

      return {
        imageBase64: data.image_base64,
        mimeType: data.mime_type || "image/png",
        seed: data.seed ? String(data.seed) : null,
        modelName: data.model || this.defaultModel,
        generationTimeSec: data.generation_time_sec,
      };
    } catch (error: any) {
      if (error?.name === "AbortError") {
        throw new Error("زمان انتظار برای پاسخ ورکر GPU به پایان رسید.");
      }
      if (error?.cause?.code === "ECONNREFUSED" || error?.message?.includes("fetch failed")) {
        throw new Error("ارتباط با ورکر Colab برقرار نشد. لطفاً مطمئن شوید نوت‌بوک و تونل فعال هستند.");
      }
      throw error;
    } finally {
      clearTimeout(timer);
    }
  }

  async checkHealth(): Promise<WorkerHealthResult> {
    if (!this.baseUrl) {
      return {
        ok: false,
        provider: this.name,
        error: "آدرس ورکر GPU (gpu_worker_url) تنظیم نشده است.",
      };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10_000);

    try {
      const res = await fetch(`${this.baseUrl}/health`, {
        method: "GET",
        signal: controller.signal,
        cache: "no-store",
      });

      if (!res.ok) {
        return {
          ok: false,
          provider: this.name,
          error: `ورکر پاسخ ناموفق داد (HTTP ${res.status}).`,
        };
      }

      const data = await res.json();
      return {
        ok: Boolean(data?.ok),
        provider: this.name,
        model: data?.model,
        gpu: data?.gpu,
        vramFreeGb: data?.vram_free_gb,
        vramTotalGb: data?.vram_total_gb,
      };
    } catch (error: any) {
      return {
        ok: false,
        provider: this.name,
        error: error?.name === "AbortError"
          ? "تایم‌اوت در بررسی سلامت ورکر Colab."
          : "ورکر Colab در دسترس نیست.",
      };
    } finally {
      clearTimeout(timer);
    }
  }
}
