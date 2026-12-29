export interface ImageGenerationInput {
  prompt: string;
  negativePrompt?: string;
  width?: number;
  height?: number;
  steps?: number;
  guidanceScale?: number;
  seed?: number;
  guideImageBase64?: string | null;
}

export interface ImageGenerationResult {
  imageBase64: string;
  mimeType: string;
  seed: string | null;
  modelName: string;
  generationTimeSec?: number;
}

export interface WorkerHealthResult {
  ok: boolean;
  provider: string;
  model?: string;
  gpu?: string;
  vramFreeGb?: number;
  vramTotalGb?: number;
  error?: string;
}

export interface ImageGeneratorProvider {
  readonly name: string;
  generateImage(input: ImageGenerationInput): Promise<ImageGenerationResult>;
  checkHealth(): Promise<WorkerHealthResult>;
}
