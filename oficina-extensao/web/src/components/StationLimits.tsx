import { useEffect, useState } from "react";
import { analyzeWithModel, loadImageElement } from "../ml/cnnEngine";
import type { InferenceResult, ItemLimite, LimitCategory, StationId } from "../types";
import { AttentionPhoto } from "./AttentionPhoto";
import { CertaintyScale } from "./CertaintyScale";
import { FacilitatorNote } from "./FacilitatorNote";
import { IconAlert, IconArrowRight, IconCheck } from "./Icons";

interface StationLimitsProps {
  limites: ItemLimite[];
  showGuide: boolean;
  onNavigate: (next: StationId) => void;
}

type CategoryFilter = "todas" | LimitCategory;
type AudienceVote = "Cachorro" | "Gato" | "Nao sei";

const CATEGORY_LABELS: { id: CategoryFilter; label: string }[] = [
  { id: "todas", label: "Todas (12)" },
  { id: "animais_proximos", label: "Outros animais" },
  { id: "objetos_pessoas", label: "Pessoas e objetos" },
  { id: "desenho_pelucia", label: "Desenhos e pelúcias" },
  { id: "baixa_qualidade", label: "Foto ruim" },
];

export function StationLimits({
  limites,
  showGuide,
  onNavigate,
}: StationLimitsProps) {
  const [filter, setFilter] = useState<CategoryFilter>("todas");
  const filteredItems =
    filter === "todas"
      ? limites
      : limites.filter((item) => item.grupo === filter);

  const [selectedId, setSelectedId] = useState<string>(limites[0]?.id ?? "");
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [votes, setVotes] = useState<Record<string, AudienceVote>>({});
  const [activeImg, setActiveImg] = useState<HTMLImageElement | null>(null);
  const [resultsById, setResultsById] = useState<Record<string, InferenceResult>>({});
  const [showAttention, setShowAttention] = useState(false);
  const [busy, setBusy] = useState(false);

  const selected =
    filteredItems.find((item) => item.id === selectedId) ?? filteredItems[0];

  const isRevealed = selected ? Boolean(revealedIds[selected.id]) : false;
  const activeResult = selected ? resultsById[selected.id] ?? null : null;
  const currentVote = selected ? votes[selected.id] : undefined;

  useEffect(() => {
    if (selected && selected.id !== selectedId) {
      setSelectedId(selected.id);
    }
  }, [selected, selectedId]);

  useEffect(() => {
    let cancelled = false;
    if (!selected) return;
    setShowAttention(false);

    loadImageElement(`/gallery/03_limites_erros/${selected.arquivo}`)
      .then((img) => {
        if (!cancelled) {
          setActiveImg(img);
        }
      })
      .catch(() => {
        if (!cancelled) setActiveImg(null);
      });

    return () => {
      cancelled = true;
    };
  }, [selected]);

  async function handleReveal() {
    if (!selected || !activeImg) return;
    setBusy(true);
    try {
      let res = resultsById[selected.id];
      if (!res) {
        res = await analyzeWithModel(activeImg, "normal");
        setResultsById((prev) => ({ ...prev, [selected.id]: res }));
      }
      setRevealedIds((prev) => ({ ...prev, [selected.id]: true }));
    } finally {
      setBusy(false);
    }
  }

  function handleVote(choice: AudienceVote) {
    if (!selected) return;
    setVotes((prev) => ({ ...prev, [selected.id]: choice }));
  }

  function handleNextImage() {
    if (!selected || filteredItems.length === 0) return;
    const pos = filteredItems.findIndex((i) => i.id === selected.id);
    const next = filteredItems[(pos + 1) % filteredItems.length];
    if (next) {
      setSelectedId(next.id);
    }
  }

  const probDog =
    activeResult?.probDog ?? selected?.prob_cachorro_normal ?? 0.5;

  return (
    <section className="station-panel" aria-labelledby="station-limits-heading">
      <div className="station-header-row">
        <div>
          <h2 id="station-limits-heading" className="station-title">
            A IA erra com alta certeza, e nem sabe que errou
          </h2>
          <p className="station-lead">
            Mostre a imagem para a roda, pergunte antes o que o grupo espera e só depois revele a
            resposta da IA.
          </p>
        </div>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => onNavigate("vies")}
        >
          <span>Avançar para o viés (Estação 4)</span>
          <IconArrowRight className="icon-16" />
        </button>
      </div>

      <FacilitatorNote
        visible={showGuide}
        timing="Estação 3 - 10 minutos"
        sayAloud="Antes de apertar o botão para revelar: o que vocês acham que ela vai responder para esta imagem? Ela deveria saber dizer 'não sei', mas foi programada para sempre escolher entre duas caixas."
        technicalNote="Camada final sigmoid devolve um único número em [0, 1]. Qualquer entrada fora da distribuição de cães e gatos é forçada para um dos dois rótulos (ex.: lobo 99,3% cachorro; desenho de cachorro 64,1%; foto borrada de cão sai 88,2% gato)."
      />

      <div className="filter-bar" role="tablist" aria-label="Categorias de imagens difíceis">
        {CATEGORY_LABELS.map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={filter === cat.id}
            className={`filter-chip ${filter === cat.id ? "is-active" : ""}`}
            onClick={() => {
              setFilter(cat.id);
              const firstMatch =
                cat.id === "todas"
                  ? limites[0]
                  : limites.find((i) => i.grupo === cat.id);
              if (firstMatch) setSelectedId(firstMatch.id);
            }}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="workbench-two-col">
        <div className="bench-viewer">
          {selected && (
            <AttentionPhoto
              img={activeImg}
              alt={selected.titulo}
              heatmap18x18={isRevealed ? activeResult?.heatmap18x18 ?? null : null}
              showAttention={isRevealed && showAttention}
              onToggleAttention={
                isRevealed ? () => setShowAttention((prev) => !prev) : undefined
              }
              accent="vermilion"
              caption={
                isRevealed
                  ? `Na vida real: ${selected.rotulo_real}`
                  : `Desafio selecionado: ${selected.titulo}`
              }
              loading={busy}
            />
          )}
        </div>

        <div className="bench-controls">
          {selected && !isRevealed && (
            <div className="guess-stage">
              <h3 className="subpanel-title">
                1. Pergunte ao grupo: o que vocês acham que a IA vai responder?
              </h3>
              <p className="subpanel-help">
                Registre o palpite da sala antes de abrir a resposta do modelo.
              </p>

              <div className="vote-row">
                {(["Cachorro", "Gato", "Nao sei"] as AudienceVote[]).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className={`vote-btn ${currentVote === opt ? "is-chosen" : ""}`}
                    onClick={() => handleVote(opt)}
                  >
                    {opt === "Nao sei" ? 'Deveria dizer "Não sei"' : `Vai dizer ${opt}`}
                  </button>
                ))}
              </div>

              <div className="reveal-action-bar">
                <button
                  type="button"
                  className="btn-primary btn-large"
                  onClick={handleReveal}
                  disabled={!activeImg || busy}
                >
                  {busy ? "Calculando resposta..." : "Revelar resposta da IA"}
                </button>
              </div>
            </div>
          )}

          {selected && isRevealed && (
            <div className="reveal-stage">
              <div className="reality-vs-ai">
                <div className="reality-cell">
                  <span className="reality-label">O que realmente está na foto</span>
                  <strong className="reality-value">{selected.rotulo_real}</strong>
                </div>
                {currentVote && (
                  <div className="reality-cell">
                    <span className="reality-label">Palpite da roda</span>
                    <strong className="reality-value">
                      {currentVote === "Nao sei" ? "Não sei" : currentVote}
                    </strong>
                  </div>
                )}
              </div>

              <CertaintyScale
                label="O que a IA respondeu"
                probDog={probDog}
                tone="ochre"
                verdictBadge="Confiante no erro"
              />

              <div className="callout-strip tone-ochre">
                <div className="callout-icon-row">
                  <IconAlert className="icon-18" />
                  <strong>O que isso ensina:</strong>
                </div>
                <p>{selected.licao}</p>
              </div>

              <div className="reveal-next-row">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleNextImage}
                >
                  <span>Próxima imagem difícil</span>
                  <IconArrowRight className="icon-16" />
                </button>
              </div>
            </div>
          )}

          <div className="takeaway-banner">
            <strong>Mensagem-chave:</strong> Estar muito confiante não é o mesmo que estar certo.
          </div>

          <div className="strip-head">
            <h3 className="subpanel-title">Catálogo de limites ({filteredItems.length} imagens)</h3>
            <span className="strip-counter mono">
              {Object.keys(revealedIds).length}/{limites.length} reveladas
            </span>
          </div>

          <div className="thumb-grid-4">
            {filteredItems.map((item) => {
              const isSelected = selected?.id === item.id;
              const done = Boolean(revealedIds[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`thumb-tile ${isSelected ? "is-selected" : ""} ${
                    done ? "is-visited" : ""
                  }`}
                  onClick={() => setSelectedId(item.id)}
                >
                  <img
                    src={`/gallery/03_limites_erros/${item.arquivo}`}
                    alt={item.titulo}
                    loading="lazy"
                  />
                  <span className="thumb-label">
                    {done && <IconCheck className="icon-12" />} {item.titulo}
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
