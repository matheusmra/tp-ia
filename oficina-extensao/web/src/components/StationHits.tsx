import { useEffect, useRef, useState } from "react";
import { analyzeWithModel, loadImageElement } from "../ml/cnnEngine";
import type { InferenceResult, ItemAcerto, StationId } from "../types";
import { AttentionPhoto } from "./AttentionPhoto";
import { CertaintyScale } from "./CertaintyScale";
import { FacilitatorNote } from "./FacilitatorNote";
import { IconArrowRight, IconCamera, IconCheck, IconShield } from "./Icons";

interface StationHitsProps {
  acertos: ItemAcerto[];
  showGuide: boolean;
  onNavigate: (next: StationId) => void;
}

export function StationHits({ acertos, showGuide, onNavigate }: StationHitsProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [customUrl, setCustomUrl] = useState<string | null>(null);
  const [customName, setCustomName] = useState<string>("");
  const [activeImg, setActiveImg] = useState<HTMLImageElement | null>(null);
  const [result, setResult] = useState<InferenceResult | null>(null);
  const [showAttention, setShowAttention] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedGallery = acertos[selectedIdx] ?? acertos[0];
  const currentUrl = customUrl
    ? customUrl
    : selectedGallery
    ? `/gallery/02_acertos_garantidos/${selectedGallery.arquivo}`
    : "";

  useEffect(() => {
    return () => {
      if (customUrl) {
        URL.revokeObjectURL(customUrl);
      }
    };
  }, [customUrl]);

  useEffect(() => {
    let cancelled = false;
    if (!currentUrl) return;

    setBusy(true);
    setErrorMsg(null);

    loadImageElement(currentUrl)
      .then(async (img) => {
        if (cancelled) return;
        setActiveImg(img);
        const inference = await analyzeWithModel(img, "normal");
        if (!cancelled) {
          setResult(inference);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorMsg(
            err instanceof Error
              ? err.message
              : "Não foi possível ler esta imagem. Tente outra foto JPG ou PNG."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setBusy(false);
      });

    return () => {
      cancelled = true;
    };
  }, [currentUrl]);

  function handleSelectGallery(idx: number) {
    if (customUrl) {
      URL.revokeObjectURL(customUrl);
      setCustomUrl(null);
      setCustomName("");
    }
    setSelectedIdx(idx);
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setCustomUrl(objectUrl);
    setCustomName(file.name);
    event.target.value = "";
  }

  function handleClearCustom() {
    if (customUrl) {
      URL.revokeObjectURL(customUrl);
    }
    setCustomUrl(null);
    setCustomName("");
  }

  const displayProbDog =
    result?.probDog ?? (customUrl ? 0.5 : selectedGallery?.prob_cachorro_normal ?? 0.5);

  const expectedLabel = customUrl ? "Foto enviada do aparelho" : selectedGallery?.rotulo_real;
  const isGalleryHit =
    !customUrl &&
    selectedGallery &&
    (displayProbDog >= 0.5 ? "Cachorro" : "Gato") === selectedGallery.rotulo_real;

  return (
    <section className="station-panel" aria-labelledby="station-hits-heading">
      <div className="station-header-row">
        <div>
          <h2 id="station-hits-heading" className="station-title">
            Quando a foto combina com o estudo, a IA acerta fácil
          </h2>
          <p className="station-lead">
            Teste os exemplos nítidos abaixo ou fotografe o pet de alguém da roda. O cálculo
            acontece dentro do próprio navegador, na hora.
          </p>
        </div>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => onNavigate("limites")}
        >
          <span>Avançar para os limites</span>
          <IconArrowRight className="icon-16" />
        </button>
      </div>

      <FacilitatorNote
        visible={showGuide}
        timing="Estação 2 - 5 minutos"
        sayAloud="Peçam para alguém mostrar a foto do cachorro ou do gato no celular ou escolham um destes exemplos. Reparem na certeza altíssima quando a imagem é parecida com o que ela estudou."
        technicalNote="Inferência executada localmente em TensorFlow.js sobre canvas 150x150. Nenhuma imagem sai do dispositivo do usuário."
      />

      <div className="workbench-two-col">
        <div className="bench-viewer">
          <AttentionPhoto
            img={activeImg}
            alt={
              customUrl
                ? `Foto do participante (${customName || "câmera"})`
                : selectedGallery?.titulo ?? "Pet da galeria"
            }
            heatmap18x18={result?.heatmap18x18 ?? null}
            showAttention={showAttention}
            onToggleAttention={() => setShowAttention((prev) => !prev)}
            accent="teal"
            caption={
              customUrl
                ? "Foto local temporária (apagada ao trocar ou fechar)"
                : `Foto real: ${selectedGallery?.rotulo_real}`
            }
            loading={busy}
          />
        </div>

        <div className="bench-controls">
          <div className="upload-action-band">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handleFileChange}
            />
            <div className="upload-action-buttons">
              <button
                type="button"
                className="btn-primary"
                onClick={() => fileInputRef.current?.click()}
              >
                <IconCamera className="icon-18" />
                <span>Testar foto do seu celular ou câmera</span>
              </button>
              {customUrl && (
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={handleClearCustom}
                >
                  Remover foto da tela
                </button>
              )}
            </div>
            <p className="privacy-line">
              <IconShield className="icon-16" />
              <span>
                Privacidade garantida: nenhuma foto enviada pelo celular é salva ou mandada para a internet.
              </span>
            </p>
          </div>

          {errorMsg && <div className="callout-strip tone-vermilion">{errorMsg}</div>}

          <CertaintyScale
            label="Resposta da IA Padrão"
            probDog={displayProbDog}
            tone="teal"
            verdictBadge={isGalleryHit ? "Acertou com folga" : undefined}
          />

          <div className="meta-inline-strip">
            <span>
              <strong>Foto analisada:</strong> {expectedLabel}
            </span>
            {result && (
              <span className="mono">
                Tempo no aparelho: {result.latencyMs} ms
              </span>
            )}
          </div>

          <div className="controls-head">
            <h3 className="subpanel-title">Ou escolha um dos 6 acertos garantidos</h3>
          </div>

          <div className="thumb-grid-3">
            {acertos.map((item, idx) => {
              const isSelected = !customUrl && idx === selectedIdx;
              const pct =
                item.prob_cachorro_normal >= 0.5
                  ? item.prob_cachorro_normal * 100
                  : (1 - item.prob_cachorro_normal) * 100;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`thumb-tile ${isSelected ? "is-selected" : ""}`}
                  onClick={() => handleSelectGallery(idx)}
                >
                  <img
                    src={`/gallery/02_acertos_garantidos/${item.arquivo}`}
                    alt={item.titulo}
                    loading="lazy"
                  />
                  <span className="thumb-label">
                    <IconCheck className="icon-12" /> {item.rotulo_real} ({pct.toFixed(1)}%)
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
