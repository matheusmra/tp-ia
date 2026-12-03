import { useEffect, useState } from "react";
import { extractPixelSample, loadImageElement } from "../ml/cnnEngine";
import type { AmostraTreino, PixelSample, StationId } from "../types";
import { FacilitatorNote } from "./FacilitatorNote";
import { IconArrowRight, IconEye, IconGrid } from "./Icons";

interface StationTrainProps {
  amostras: AmostraTreino[];
  showGuide: boolean;
  onNavigate: (next: StationId) => void;
}

export function StationTrain({
  amostras,
  showGuide,
  onNavigate,
}: StationTrainProps) {
  const normalSamples = amostras.filter(
    (item) => item.grupo === "normal_gato" || item.grupo === "normal_cao"
  );

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [viewMode, setViewMode] = useState<"human" | "numbers">("human");
  const [pixelSample, setPixelSample] = useState<PixelSample | null>(null);

  const selected = normalSamples[selectedIndex] ?? normalSamples[0];
  const imgSrc = selected
    ? `/gallery/01_treino_amostras/${selected.arquivo}`
    : "";

  useEffect(() => {
    let active = true;
    if (!imgSrc) return;
    loadImageElement(imgSrc)
      .then((img) => {
        if (!active) return;
        setPixelSample(extractPixelSample(img, 10));
      })
      .catch(() => {
        if (active) setPixelSample(null);
      });
    return () => {
      active = false;
    };
  }, [imgSrc]);

  return (
    <section className="station-panel" aria-labelledby="station-train-heading">
      <div className="station-header-row">
        <div>
          <h2 id="station-train-heading" className="station-title">
            O que a IA estudou antes da oficina
          </h2>
          <p className="station-lead">
            Mostramos 2.400 fotografias reais de cachorros e gatos para este programa.
            Ele não sabe o que é um animal: ele compara conjuntos de pontos coloridos e formatos.
          </p>
        </div>
        <button
          type="button"
          className="btn-primary"
          data-primary-action="true"
          onClick={() => onNavigate("acertos")}
        >
          <span>Ir para testar fotos (Estação 2)</span>
          <IconArrowRight className="icon-16" />
        </button>
      </div>

      <FacilitatorNote
        visible={showGuide}
        timing="Estação 1 - 5 minutos"
        sayAloud="Ensinamos este programa a diferenciar cães e gatos mostrando milhares de fotos para ele. Vamos ver o que ele estudou antes de testar se aprendeu?"
        technicalNote="CNN da Lista 8 adaptada para imagens 150x150 RGB. A IA Padrão treinou com 2.400 exemplos equilibrados (1.200 cães e 1.200 gatos) e atingiu 75,8% de acertos em teste balanceado."
      />

      <div className="workbench-two-col">
        <div className="bench-viewer">
          <div className="viewer-toolbar">
            <span className="toolbar-caption">
              Exemplo de estudo: <strong>{selected?.rotulo_real}</strong>
            </span>
            <div className="segmented-control" role="group" aria-label="Modo de visualização da foto">
              <button
                type="button"
                className={viewMode === "human" ? "is-active" : ""}
                onClick={() => setViewMode("human")}
              >
                <IconEye className="icon-16" />
                <span>Como nós vemos</span>
              </button>
              <button
                type="button"
                className={viewMode === "numbers" ? "is-active" : ""}
                onClick={() => setViewMode("numbers")}
              >
                <IconGrid className="icon-16" />
                <span>Como a IA enxerga (números)</span>
              </button>
            </div>
          </div>

          {viewMode === "human" ? (
            <div className="train-photo-stage">
              {imgSrc && (
                <img
                  src={imgSrc}
                  alt={`Foto de treino de ${selected?.rotulo_real}`}
                  className="train-photo-img"
                />
              )}
            </div>
          ) : (
            <div className="pixel-matrix-stage">
              <div
                className="pixel-matrix-grid"
                role="img"
                aria-label="Grade numérica mostrando os níveis de brilho de cada ponto da imagem"
              >
                {pixelSample?.cells.map((cell, idx) => (
                  <div
                    key={idx}
                    className="pixel-cell mono"
                    style={{
                      backgroundColor: `rgb(${cell.r}, ${cell.g}, ${cell.b})`,
                      color: cell.lum > 135 ? "#17181A" : "#FFFFFF",
                    }}
                    title={`Ponto ${idx + 1}: vermelho ${cell.r}, verde ${cell.g}, azul ${cell.b}`}
                  >
                    {cell.lum}
                  </div>
                ))}
              </div>
              <p className="pixel-matrix-note">
                Para o computador, a foto vira apenas uma tabela de números de brilho (0 = escuro, 255 = claro).
              </p>
            </div>
          )}

          <div className="bench-summary-strip">
            <div className="stat-item">
              <span className="stat-label">Fotos de estudo (IA Padrão)</span>
              <strong className="stat-value mono">2.400</strong>
            </div>
            <div className="stat-item">
              <span className="stat-label">Taxa de acertos no teste</span>
              <strong className="stat-value mono">75,8%</strong>
            </div>
            <div className="stat-item">
              <span className="stat-label">Respostas possíveis</span>
              <strong className="stat-value">Gato ou Cachorro</strong>
            </div>
          </div>
        </div>

        <div className="bench-controls">
          <div className="controls-head">
            <h3 className="subpanel-title">Amostras reais da base de estudo</h3>
            <p className="subpanel-help">
              Clique em uma foto abaixo e alterne para "Como a IA enxerga" para mostrar ao grupo.
            </p>
          </div>

          <div className="thumb-grid-4">
            {normalSamples.map((item, idx) => (
              <button
                key={item.arquivo}
                type="button"
                className={`thumb-tile ${idx === selectedIndex ? "is-selected" : ""}`}
                onClick={() => setSelectedIndex(idx)}
              >
                <img
                  src={`/gallery/01_treino_amostras/${item.arquivo}`}
                  alt={`Amostra de treino: ${item.rotulo_real}`}
                  loading="lazy"
                />
                <span className="thumb-label">{item.rotulo_real}</span>
              </button>
            ))}
          </div>

          <div className="callout-strip tone-teal">
            <strong>Regra de bolso:</strong> tudo o que o programa sabe veio apenas dessas fotos de
            estudo. Ele nunca viu uma raposa, um carro ou um desenho animado.
          </div>
        </div>
      </div>
    </section>
  );
}
