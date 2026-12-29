import { ColabImageGeneratorProvider } from "./colab-provider";
import { GeminiImageGeneratorProvider } from "./gemini-provider";
import { ImageGeneratorProvider } from "./types";

export function createImageGeneratorProvider(
  config: Record<string, string>
): ImageGeneratorProvider {
  const providerName = (
    config["image_provider"] ||
    process.env.IMAGE_PROVIDER ||
    "colab"
  ).toLowerCase();

  if (providerName === "gemini") {
    return new GeminiImageGeneratorProvider({
      apiKey:
        config["google_api_key"] ||
        config["nano_api_key"] ||
        process.env.GOOGLE_API_KEY ||
        "",
      modelName: config["google_model_name"] || process.env.GOOGLE_MODEL_NAME,
    });
  }

  return new ColabImageGeneratorProvider({
    workerUrl: config["gpu_worker_url"] || process.env.GPU_WORKER_URL || "",
    apiKey: config["gpu_worker_api_key"] || process.env.GPU_WORKER_API_KEY || "",
    defaultModel:
      config["gpu_model_name"] ||
      process.env.GPU_MODEL_NAME ||
      "SG161222/RealVisXL_V4.0",
  });
}

export * from "./types";
