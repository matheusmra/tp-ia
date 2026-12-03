import * as tf from "@tensorflow/tfjs";
import type {
  DualInferenceResult,
  InferenceResult,
  ModelKey,
  PixelCell,
  PixelSample,
} from "../types";

const IMG_SIZE = 150;
const HEATMAP_SIZE = 18;

interface LoadedPipeline {
  model: tf.LayersModel;
  convSubModel: tf.LayersModel;
  forwardHeadLogit: (fmaps: tf.Tensor4D) => tf.Scalar;
}

const MODEL_PATHS: Record<ModelKey, string> = {
  normal: "/models/normal/model.json",
  enviesado: "/models/enviesado/model.json",
};

const pipelines: Partial<Record<ModelKey, LoadedPipeline>> = {};
let loadingPromise: Promise<void> | null = null;

function buildPipeline(model: tf.LayersModel): LoadedPipeline {
  const convOut = model.getLayer("conv2d_4").output as tf.SymbolicTensor;
  const convSubModel = tf.model({ inputs: model.inputs, outputs: convOut });

  const bn4 = model.getLayer("batch_normalization_4");
  const pool4 = model.getLayer("max_pooling2d_4");
  const gap = model.getLayer("global_average_pooling2d_1");
  const dense1 = model.getLayer("dense_1");
  const dense2 = model.getLayer("dense_2");
  const [kernel2, bias2] = dense2.getWeights();

  const forwardHeadLogit = (fmaps: tf.Tensor4D): tf.Scalar => {
    const a = bn4.apply(fmaps, { training: false }) as tf.Tensor;
    const b = pool4.apply(a) as tf.Tensor;
    const c = gap.apply(b) as tf.Tensor;
    const d = dense1.apply(c) as tf.Tensor;
    return tf.add(tf.matMul(d, kernel2), bias2).squeeze() as tf.Scalar;
  };

  return { model, convSubModel, forwardHeadLogit };
}

export function ensureModelsLoaded(): Promise<void> {
  if (pipelines.normal && pipelines.enviesado) {
    return Promise.resolve();
  }
  if (!loadingPromise) {
    loadingPromise = (async () => {
      await tf.ready();
      const [normalModel, biasedModel] = await Promise.all([
        tf.loadLayersModel(MODEL_PATHS.normal),
        tf.loadLayersModel(MODEL_PATHS.enviesado),
      ]);
      pipelines.normal = buildPipeline(normalModel);
      pipelines.enviesado = buildPipeline(biasedModel);

      // Warm up WebGL/CPU kernels once on an ephemeral zero tensor
      const warmup = tf.zeros([1, IMG_SIZE, IMG_SIZE, 3]);
      tf.tidy(() => {
        pipelines.normal?.model.predict(warmup);
        pipelines.enviesado?.model.predict(warmup);
      });
      warmup.dispose();
    })();
  }
  return loadingPromise;
}

export function areModelsReady(): boolean {
  return Boolean(pipelines.normal && pipelines.enviesado);
}

function sourceToTensor(source: HTMLImageElement | HTMLCanvasElement): tf.Tensor4D {
  const canvas = document.createElement("canvas");
  canvas.width = IMG_SIZE;
  canvas.height = IMG_SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Contexto 2D indisponível para preparar a imagem.");
  }
  ctx.drawImage(source, 0, 0, IMG_SIZE, IMG_SIZE);

  return tf.tidy(() =>
    tf.browser
      .fromPixels(canvas)
      .toFloat()
      .div(255)
      .expandDims(0) as tf.Tensor4D
  );
}

function runPipelineWithTensor(
  inputTensor: tf.Tensor4D,
  modelKey: ModelKey
): InferenceResult {
  const pipeline = pipelines[modelKey];
  if (!pipeline) {
    throw new Error(`Modelo '${modelKey}' ainda não carregado.`);
  }

  const t0 = performance.now();

  const fmaps = tf.tidy(
    () => pipeline.convSubModel.predict(inputTensor) as tf.Tensor4D
  );

  const logitScalar = tf.tidy(() => pipeline.forwardHeadLogit(fmaps));
  const logitVal = logitScalar.dataSync()[0];
  logitScalar.dispose();

  const probDog = 1 / (1 + Math.exp(-logitVal));
  const probCat = 1 - probDog;
  const predictedClass = probDog >= 0.5 ? "Cachorro" : "Gato";
  const certaintyPct = Math.max(probDog, probCat) * 100;

  const heatmapTensor = tf.tidy(() => {
    const gradFn = tf.grad((fm: tf.Tensor) => {
      const logit = pipeline.forwardHeadLogit(fm as tf.Tensor4D);
      return probDog >= 0.5 ? logit : logit.neg();
    });
    const grads = gradFn(fmaps) as tf.Tensor4D;
    const weights = grads.mean([0, 1, 2]);
    const spatial = fmaps.squeeze([0]).mul(weights).sum(-1);
    const positive = tf.relu(spatial);
    const maxVal = positive.max().add(1e-7);
    return positive.div(maxVal);
  });

  const rawHeatmap = heatmapTensor.dataSync();
  const heatmap18x18 = new Float32Array(HEATMAP_SIZE * HEATMAP_SIZE);
  heatmap18x18.set(rawHeatmap.subarray(0, heatmap18x18.length));

  heatmapTensor.dispose();
  fmaps.dispose();

  return {
    modelKey,
    probDog,
    probCat,
    predictedClass,
    certaintyPct,
    heatmap18x18,
    latencyMs: Math.round(performance.now() - t0),
  };
}

export async function analyzeWithModel(
  source: HTMLImageElement | HTMLCanvasElement,
  modelKey: ModelKey
): Promise<InferenceResult> {
  await ensureModelsLoaded();
  const inputTensor = sourceToTensor(source);
  try {
    return runPipelineWithTensor(inputTensor, modelKey);
  } finally {
    inputTensor.dispose();
  }
}

export async function analyzeDual(
  source: HTMLImageElement | HTMLCanvasElement
): Promise<DualInferenceResult> {
  await ensureModelsLoaded();
  const inputTensor = sourceToTensor(source);
  try {
    const normal = runPipelineWithTensor(inputTensor, "normal");
    const enviesado = runPipelineWithTensor(inputTensor, "enviesado");
    return { normal, enviesado };
  } finally {
    inputTensor.dispose();
  }
}

export function drawAttentionOverlay(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  heatmap18x18: Float32Array | null,
  showOverlay: boolean,
  accent: "teal" | "vermilion" = "teal"
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#EAE8E1";
  ctx.fillRect(0, 0, width, height);

  // Preserve entire photo (contain) so nothing is cropped and 18x18 heatmap stays 1:1 aligned
  const scale = Math.min(width / img.naturalWidth, height / img.naturalHeight);
  const drawW = img.naturalWidth * scale;
  const drawH = img.naturalHeight * scale;
  const offsetX = (width - drawW) / 2;
  const offsetY = (height - drawH) / 2;

  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

  if (!showOverlay || !heatmap18x18 || heatmap18x18.length < HEATMAP_SIZE * HEATMAP_SIZE) {
    return;
  }

  // Slight dim only inside photo area so highlighted heat regions stay clear on projectors
  ctx.fillStyle = "rgba(18, 20, 24, 0.28)";
  ctx.fillRect(offsetX, offsetY, drawW, drawH);

  const heatCanvas = document.createElement("canvas");
  heatCanvas.width = HEATMAP_SIZE;
  heatCanvas.height = HEATMAP_SIZE;
  const heatCtx = heatCanvas.getContext("2d");
  if (!heatCtx) return;

  const imgData = heatCtx.createImageData(HEATMAP_SIZE, HEATMAP_SIZE);
  for (let i = 0; i < HEATMAP_SIZE * HEATMAP_SIZE; i++) {
    const v = Math.min(1, Math.max(0, heatmap18x18[i]));
    let r = 0;
    let g = 0;
    let b = 0;
    let a = 0;

    if (v > 0.14) {
      const t = (v - 0.14) / 0.86;
      if (accent === "vermilion") {
        // Ochre -> Safelight Vermilion hot spot
        r = Math.round(230 + 25 * t);
        g = Math.round(180 - 135 * t);
        b = Math.round(45 - 25 * t);
      } else {
        // Warm Gold -> Deep Amber-Red hot spot
        r = Math.round(245);
        g = Math.round(205 - 155 * t);
        b = Math.round(45 - 25 * t);
      }
      a = Math.round(35 + 175 * Math.pow(t, 1.1));
    }

    const idx = i * 4;
    imgData.data[idx] = r;
    imgData.data[idx + 1] = g;
    imgData.data[idx + 2] = b;
    imgData.data[idx + 3] = a;
  }

  heatCtx.putImageData(imgData, 0, 0);

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(heatCanvas, offsetX, offsetY, drawW, drawH);
  ctx.restore();
}

export function extractPixelSample(
  img: HTMLImageElement,
  gridSize = 10
): PixelSample {
  const canvas = document.createElement("canvas");
  canvas.width = gridSize;
  canvas.height = gridSize;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return { gridSize, cells: [] };
  }
  ctx.drawImage(img, 0, 0, gridSize, gridSize);
  const { data } = ctx.getImageData(0, 0, gridSize, gridSize);
  const cells: PixelCell[] = [];
  for (let i = 0; i < gridSize * gridSize; i++) {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];
    const lum = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
    cells.push({ r, g, b, lum });
  }
  return { gridSize, cells };
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Não foi possível abrir a imagem: ${src}`));
    img.src = src;
  });
}
