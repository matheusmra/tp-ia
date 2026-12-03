import { useEffect, useRef, useState } from "react";
import { analyzeDual, loadImageElement } from "../ml/cnnEngine";
import type {
  AmostraTreino,
  DualInferenceResult,
  ItemVies,
  ResumoModelos,
  StationId,
} from "../types";
import { AttentionPhoto } from "./AttentionPhoto";
import { CertaintyScale } from "./CertaintyScale";
import { FacilitatorNote } from "./FacilitatorNote";
import { IconArrowRight, IconCamera, IconShield } from "./Icons";

interface StationBiasProps {
  amostras: AmostraTreino[];
  vies: ItemVies[];
  resumo: ResumoModelos;
  showGuide: boolean;
  onNavigate: (next: StationId) => void;
}

export function StationBias({
  amostras,
  vies,
  resumo,
  showGuide,
  onNavigate,
}: StationBiasProps) {
  const biasedTrainSamples = amostras.filter(
    (item) => item.grupo === "vies_cao_escuro" || item.grupo === "vies_gato_claro"
  );

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [customUrl, setCustomUrl] = useState<string | null>(null);
  const [activeImg, setActiveImg] = useState<HTMLImageElement | null>(null);
  const [dualResult, setDualResult] = useState<DualInferenceResult | null>(null);
  const [showAttention, setShowAttention] = useState(true);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedItem = vies[selectedIdx] ?? vies[0];
  const currentUrl = customUrl
    ? customUrl
    : selectedItem
    ? `/gallery/04_vies_comparacao/${selectedItem.arquivo}`
    : "";

  useEffect(() => {
    return () => {
      if (customUrl) URL.revokeObjectURL(customUrl);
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
        const res = await analyzeDual(img);
        if (!cancelled) setDualResult(res);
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

  function handleSelectItem(idx: number) {
    if (customUrl) {
      URL.revokeObjectURL(customUrl);
      setCustomUrl(null);
    }
    setSelectedIdx(idx);
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setCustomUrl(URL.createObjectURL(file));
    event.target.value = "";
  }

  function handleClearCustom() {
    if (customUrl) URL.revokeObjectURL(customUrl);
    setCustomUrl(null);
    setErrorMsg(null);
  }

  const subgroupRows = resumo.subgrupos.filter((s) => s.Imagens === 88);

  const normalProbDog =
    dualResult?.normal.probDog ??
    (customUrl ? 0.5 : selectedItem?.prob_cachorro_normal ?? 0.5);
  const biasedProbDog =
    dualResult?.enviesado.probDog ??
    (customUrl ? 0.5 : selectedItem?.prob_cachorro_enviesada ?? 0.5);

  const normalClass = normalProbDog >= 0.5 ? "Cachorro" : "Gato";
  const biasedClass = biasedProbDog >= 0.5 ? "Cachorro" : "Gato";

  return (
    <section className="station-panel" aria-labelledby="station-bias-heading">
      <div className="station-header-row">
        <div>
          <h2 id="station-bias-heading" className="station-title">
            Quando o conjunto de estudo é torto, a IA aprende preconceito
          </h2>
          <p className="station-lead">
            Treinamos uma segunda IA usando exatamente a mesma tecnologia, mas mostrando apenas
            cachorros escuros e gatos claros. Veja as duas responderem à mesma foto ao vivo.
          </p>
        </div>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => onNavigate("conversa")}
        >
          <span>Ir para conversa e pesquisa</span>
          <IconArrowRight className="icon-16" />
        </button>
      </div>

      <FacilitatorNote
        visible={showGuide}
        timing="Estação 4 - 10 minutos (Bônus de viés)"
        sayAloud="Agora comparem duas IAs irmãs na mesma foto. A IA Enviesada não é 'malvada': ela apenas ligou cor escura a cachorro e cor clara a gato porque foi isso que mostramos nos exemplos dela."
        technicalNote="cnn_enviesada usou exatamente a mesma arquitetura construir_cnn da Lista 8, treinada em 1.800 fotos enviesadas (900 cães escuros + 900 gatos claros). Nos subgrupos fora do viés, acerta 3,4% em cães claros e 0,0% em gatos escuros."
      />

      <div className="bias-diet-grid">
        <div className="diet-panel">
          <div className="diet-head">
            <h3>O que a IA Enviesada estudou</h3>
            <span className="mono diet-count">1.800 fotos selecionadas</span>
          </div>
          <p className="diet-copy">
            Só mostramos cachorros escuros (900) e gatos claros (900). Ela associou o tom do pelo ao tipo de animal.
          </p>
          <div className="mini-strip-8">
            {biasedTrainSamples.map((s) => (
              <div key={s.arquivo} className="mini-tile">
                <img
                  src={`/gallery/01_treino_amostras/${s.arquivo}`}
                  alt={`Treino enviesado: ${s.rotulo_real}`}
                  loading="lazy"
                />
                <span>{s.rotulo_real}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="diet-panel">
          <div className="diet-head">
            <h3>Resultado real nos grupos de teste (88 fotos por grupo)</h3>
            <span className="legend-pair">
              <i className="dot-teal" /> IA Padrão
              <i className="dot-vermilion" /> IA Enviesada
            </span>
          </div>

          <div className="subgroup-bars">
            {subgroupRows.map((row) => {
              const pNorm = Math.round(row["Acertos IA Padrao"] * 1000) / 10;
              const pBias = Math.round(row["Acertos IA Enviesada"] * 1000) / 10;
              const isShock = row["Diferenca (p.p.)"] < -20;
              return (
                <div
                  key={row.Subgrupo}
                  className={`subgroup-row ${isShock ? "is-shock" : ""}`}
                >
                  <div className="subgroup-label-row">
                    <span>{row.Subgrupo}</span>
                    <span className="mono">
                      {pNorm.toFixed(1)}% vs {pBias.toFixed(1)}%
                    </span>
                  </div>
                  <div className="dual-bar-track">
                    <div
                      className="dual-bar-normal"
                      style={{ width: `${Math.max(2, pNorm)}%` }}
                      title={`IA Padrão: ${pNorm.toFixed(1)}%`}
                    />
                    <div
                      className="dual-bar-biased"
                      style={{ width: `${Math.max(2, pBias)}%` }}
                      title={`IA Enviesada: ${pBias.toFixed(1)}%`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="bias-comparator-toolbar">
        <div className="bias-selector-wrap">
          <span className="subpanel-title">Comparar ao vivo na mesma foto:</span>
          <div className="bias-pill-list">
            {vies.map((item, idx) => {
              const isSelected = !customUrl && idx === selectedIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`filter-chip ${isSelected ? "is-active" : ""}`}
                  onClick={() => handleSelectItem(idx)}
                >
                  {item.rotulo_real} ({item.tipo === "choque" ? "fora do viés" : "controle"})
                </button>
              );
            })}
          </div>
        </div>

        <div className="bias-toolbar-actions">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={handleFileChange}
          />
          <button
            type="button"
            className="btn-secondary"
            onClick={() => fileInputRef.current?.click()}
          >
            <IconCamera className="icon-16" />
            <span>Testar foto do celular</span>
          </button>
          {customUrl && (
            <button
              type="button"
              className="btn-ghost"
              onClick={handleClearCustom}
            >
              Remover foto
            </button>
          )}
          <button
            type="button"
            className={`btn-toggle-attention ${showAttention ? "is-on" : ""}`}
            onClick={() => setShowAttention((prev) => !prev)}
          >
            <span>{showAttention ? "Ocultar onde olharam" : "Mostrar onde olharam"}</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="callout-strip tone-vermilion" style={{ marginTop: "12px" }}>
          {errorMsg}
        </div>
      )}

      {customUrl && !errorMsg && (
        <p className="privacy-line">
          <IconShield className="icon-16" />
          <span>
            Comparação local temporária com sua foto: nenhum arquivo sai deste aparelho.
          </span>
        </p>
      )}

      <div className="dual-compare-grid">
        <div className="compare-column tone-teal-col">
          <CertaintyScale
            label="IA Padrão (treino equilibrado)"
            probDog={normalProbDog}
            tone="teal"
            verdictBadge={
              !customUrl && selectedItem
                ? normalClass === selectedItem.rotulo_real
                  ? "Acertou"
                  : "Errou"
                : undefined
            }
          />
          <AttentionPhoto
            img={activeImg}
            alt="Visão da IA Padrão"
            heatmap18x18={dualResult?.normal.heatmap18x18 ?? null}
            showAttention={showAttention}
            accent="teal"
            caption={
              !customUrl && selectedItem
                ? `Foto real: ${selectedItem.rotulo_real}`
                : "Foto do celular - IA Padrão"
            }
            size={360}
            loading={busy}
          />
        </div>

        <div className="compare-column tone-vermilion-col">
          <CertaintyScale
            label="IA Enviesada (só cães escuros / gatos claros)"
            probDog={biasedProbDog}
            tone="vermilion"
            verdictBadge={
              !customUrl && selectedItem
                ? biasedClass === selectedItem.rotulo_real
                  ? "Acertou"
                  : "Errou pelo viés"
                : undefined
            }
          />
          <AttentionPhoto
            img={activeImg}
            alt="Visão da IA Enviesada"
            heatmap18x18={dualResult?.enviesado.heatmap18x18 ?? null}
            showAttention={showAttention}
            accent="vermilion"
            caption={
              !customUrl && selectedItem
                ? `Foto real: ${selectedItem.rotulo_real}`
                : "Foto do celular - IA Enviesada"
            }
            size={360}
            loading={busy}
          />
        </div>
      </div>
    </section>
  );
}
