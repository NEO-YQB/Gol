import {
  ImageGenerationInput,
  ImageGenerationResult,
  ImageGeneratorProvider,
  WorkerHealthResult,
} from "./types";

export interface GeminiProviderConfig {
  apiKey: string;
  modelName?: string;
}

export class GeminiImageGeneratorProvider implements ImageGeneratorProvider {
  readonly name = "gemini";
  private readonly apiKey: string;
  private readonly modelName: string;

  constructor(config: GeminiProviderConfig) {
    this.apiKey = config.apiKey || "";
    this.modelName = config.modelName || "gemini-2.0-flash-exp-image-generation";
  }

  async generateImage(input: ImageGenerationInput): Promise<ImageGenerationResult> {
    if (!this.apiKey) {
      throw new Error("کلید API گوگل (google_api_key) تنظیم نشده است.");
    }

    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${this.modelName}:generateContent?key=${this.apiKey}`;
    const contentsParts: Array<Record<string, unknown>> = [{ text: input.prompt }];

    if (input.guideImageBase64) {
      contentsParts.push({
        inlineData: {
          data: input.guideImageBase64,
          mimeType: "image/jpeg",
        },
      });
    }

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: contentsParts }],
        generationConfig: {
          temperature: 1,
          topK: 32,
          topP: 1,
          maxOutputTokens: 2048,
          candidateCount: 1,
        },
      }),
    });

    const result = await response.json();

    if (result?.error) {
      throw new Error(`Google Error: ${result.error.message}`);
    }

    let finalImageBase64: string | null = null;

    if (result?.candidates?.[0]?.content?.parts) {
      for (const part of result.candidates[0].content.parts) {
        if (part?.inlineData?.data) {
          finalImageBase64 = part.inlineData.data;
          break;
        }
        if (part?.inline_data?.data) {
          finalImageBase64 = part.inline_data.data;
          break;
        }
      }
    }

    if (!finalImageBase64 && result?.predictions?.[0]?.bytesBase64Encoded) {
      finalImageBase64 = result.predictions[0].bytesBase64Encoded;
    }

    if (!finalImageBase64) {
      throw new Error("تصویر توسط Gemini تولید نشد.");
    }

    return {
      imageBase64: finalImageBase64,
      mimeType: "image/png",
      seed: null,
      modelName: this.modelName,
    };
  }

  async checkHealth(): Promise<WorkerHealthResult> {
    return {
      ok: Boolean(this.apiKey),
      provider: this.name,
      model: this.modelName,
      error: this.apiKey ? undefined : "کلید API گوگل تنظیم نشده است.",
    };
  }
}
