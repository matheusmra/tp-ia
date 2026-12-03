import { useEffect, useRef } from "react";
import { drawAttentionOverlay } from "../ml/cnnEngine";
import { IconEye } from "./Icons";

interface AttentionPhotoProps {
  img: HTMLImageElement | null;
  alt: string;
  heatmap18x18: Float32Array | null;
  showAttention: boolean;
  onToggleAttention?: () => void;
  accent?: "teal" | "vermilion";
  caption?: string;
  size?: number;
  loading?: boolean;
}

export function AttentionPhoto({
  img,
  alt,
  heatmap18x18,
  showAttention,
  onToggleAttention,
  accent = "teal",
  caption,
  size = 420,
  loading = false,
}: AttentionPhotoProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !img) return;
    drawAttentionOverlay(canvas, img, heatmap18x18, showAttention, accent);
  }, [img, heatmap18x18, showAttention, accent]);

  return (
    <figure className="photo-frame-wrap">
      <div className="photo-stage">
        <canvas
          ref={canvasRef}
          width={size}
          height={size}
          className="photo-canvas"
          aria-label={alt}
        />
        {loading && <div className="photo-loading">Analisando imagem...</div>}
        {showAttention && heatmap18x18 && (
          <div className="attention-legend">
            Áreas em destaque = onde a IA buscou pistas
          </div>
        )}
      </div>

      <figcaption className="photo-footer">
        <span className="photo-caption">{caption || alt}</span>
        {onToggleAttention && (
          <button
            type="button"
            className={`btn-toggle-attention ${showAttention ? "is-on" : ""}`}
            onClick={onToggleAttention}
            disabled={!heatmap18x18}
          >
            <IconEye className="icon-16" />
            <span>
              {showAttention ? "Ocultar mapa de atenção" : "Mostrar onde a IA olhou"}
            </span>
          </button>
        )}
      </figcaption>
    </figure>
  );
}
