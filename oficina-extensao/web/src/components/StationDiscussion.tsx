import { useEffect, useState } from "react";
import type { PollEntry, TrustLevel } from "../types";
import { FacilitatorNote } from "./FacilitatorNote";
import { IconCheck, IconDownload } from "./Icons";

interface StationDiscussionProps {
  perguntas: string[];
  fraseFinal: string;
  showGuide: boolean;
}

const STORAGE_KEY = "oficina_ia_pesquisa_v1";

const TRUST_OPTIONS: { value: TrustLevel; label: string }[] = [
  { value: "muito", label: "Muito confiável" },
  { value: "mais_ou_menos", label: "Mais ou menos" },
  { value: "pouco", label: "Pouco confiável" },
];

const TRUST_LABEL_MAP: Record<TrustLevel, string> = {
  muito: "Muito confiável",
  mais_ou_menos: "Mais ou menos",
  pouco: "Pouco confiável",
};

function loadSavedEntries(): PollEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PollEntry[]) : [];
  } catch {
    return [];
  }
}

export function StationDiscussion({
  perguntas,
  fraseFinal,
  showGuide,
}: StationDiscussionProps) {
  const [entries, setEntries] = useState<PollEntry[]>(() => loadSavedEntries());
  const [antes, setAntes] = useState<TrustLevel>("muito");
  const [depois, setDepois] = useState<TrustLevel>("mais_ou_menos");
  const [surpresa, setSurpresa] = useState("");
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [entries]);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const newEntry: PollEntry = {
      id: `resp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
      antes,
      depois,
      surpresa: surpresa.trim(),
    };
    setEntries((prev) => [newEntry, ...prev]);
    setSurpresa("");
    setSubmittedNotice(true);
    setConfirmClear(false);
    window.setTimeout(() => setSubmittedNotice(false), 3500);
  }

  function downloadFile(content: string, filename: string, mime: string) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function handleExportCsv() {
    const header = "id,data_hora,antes_oficina,depois_oficina,o_que_mais_surpreendeu";
    const rows = entries.map((item) => {
      const cleanNote = `"${item.surpresa.replace(/"/g, '""').replace(/\r?\n/g, " ")}"`;
      return [
        item.id,
        item.createdAt,
        TRUST_LABEL_MAP[item.antes],
        TRUST_LABEL_MAP[item.depois],
        cleanNote,
      ].join(",");
    });
    const csv = "\uFEFF" + [header, ...rows].join("\n");
    downloadFile(csv, "respostas_oficina_ia_apc.csv", "text/csv;charset=utf-8");
  }

  function handleExportJson() {
    const payload = {
      oficina: "A IA acerta, erra... e nem sabe que errou",
      exportado_em: new Date().toISOString(),
      total_respostas: entries.length,
      respostas: entries.map((e) => ({
        ...e,
        antes_texto: TRUST_LABEL_MAP[e.antes],
        depois_texto: TRUST_LABEL_MAP[e.depois],
      })),
    };
    downloadFile(
      JSON.stringify(payload, null, 2),
      "respostas_oficina_ia_apc.json",
      "application/json"
    );
  }

  const total = entries.length;
  const countTrust = (field: "antes" | "depois", level: TrustLevel) =>
    entries.filter((e) => e[field] === level).length;

  return (
    <section className="station-panel" aria-labelledby="station-discussion-heading">
      <div className="station-header-row">
        <div>
          <h2 id="station-discussion-heading" className="station-title">
            Conversa final e pesquisa rápida da oficina
          </h2>
          <p className="station-lead">
            Debata as três perguntas com o grupo e colete as respostas anônimas de percepção antes e
            depois para o relatório extensionista (APC).
          </p>
        </div>
      </div>

      <FacilitatorNote
        visible={showGuide}
        timing="Estação 5 - 5 a 10 minutos"
        sayAloud="Para fechar: vocês confiariam em uma IA assim para algo importante na saúde, no crédito ou na justiça? O que precisamos cobrar antes de colocar uma IA para decidir sobre pessoas?"
        technicalNote="As respostas da pesquisa rápida ficam salvas apenas no navegador (localStorage). Ao final da oficina, clique em 'Baixar CSV' para anexar os gráficos e relatos no formulário do APC."
      />

      <blockquote className="closing-quote">
        "{fraseFinal}"
      </blockquote>

      <ol className="questions-row">
        {perguntas.map((pergunta, idx) => (
          <li key={idx} className="question-item">
            <p className="question-text">{pergunta.replace(/^\d+\.\s*/, "")}</p>
          </li>
        ))}
      </ol>

      <div className="workbench-two-col survey-layout">
        <form className="survey-form" onSubmit={handleSubmit}>
          <h3 className="subpanel-title">Formulário rápido e anônimo do participante</h3>
          <p className="subpanel-help">
            Nenhum nome é pedido. Preencha uma vez por participante no celular ou notebook da roda.
          </p>

          <fieldset className="poll-fieldset">
            <legend>
              1. Antes da oficina, eu achava que a IA era:
            </legend>
            <div className="poll-radio-row">
              {TRUST_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className={`poll-choice ${antes === opt.value ? "is-checked" : ""}`}
                >
                  <input
                    type="radio"
                    name="antes"
                    value={opt.value}
                    checked={antes === opt.value}
                    onChange={() => setAntes(opt.value)}
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="poll-fieldset">
            <legend>
              2. Depois da oficina, eu acho que a IA é:
            </legend>
            <div className="poll-radio-row">
              {TRUST_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className={`poll-choice ${depois === opt.value ? "is-checked" : ""}`}
                >
                  <input
                    type="radio"
                    name="depois"
                    value={opt.value}
                    checked={depois === opt.value}
                    onChange={() => setDepois(opt.value)}
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="poll-textarea-wrap">
            <label htmlFor="campo-surpresa">3. O que mais te surpreendeu?</label>
            <textarea
              id="campo-surpresa"
              rows={3}
              value={surpresa}
              onChange={(e) => setSurpresa(e.target.value)}
              placeholder="Escreva em poucas palavras o que chamou mais atenção..."
            />
          </div>

          <div className="survey-submit-row">
            <button type="submit" className="btn-primary">
              <IconCheck className="icon-16" />
              <span>Registrar resposta anônima</span>
            </button>
            {submittedNotice && (
              <span className="saved-feedback">Resposta salva neste aparelho.</span>
            )}
          </div>
        </form>

        <div className="survey-results">
          <div className="results-head">
            <div>
              <h3 className="subpanel-title">Consolidado da turma ({total} respostas)</h3>
              <p className="subpanel-help">
                Comparação direta entre confiança antes e depois da oficina.
              </p>
            </div>
            <div className="export-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={handleExportCsv}
                disabled={total === 0}
              >
                <IconDownload className="icon-16" />
                <span>Baixar CSV (APC)</span>
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={handleExportJson}
                disabled={total === 0}
              >
                <span>JSON</span>
              </button>
            </div>
          </div>

          <div className="before-after-table">
            {TRUST_OPTIONS.map((opt) => {
              const cAntes = countTrust("antes", opt.value);
              const cDepois = countTrust("depois", opt.value);
              const pAntes = total > 0 ? Math.round((cAntes / total) * 100) : 0;
              const pDepois = total > 0 ? Math.round((cDepois / total) * 100) : 0;
              return (
                <div key={opt.value} className="ba-row">
                  <div className="ba-label-col">
                    <strong>{opt.label}</strong>
                    <span className="mono">
                      Antes: {cAntes} ({pAntes}%) | Depois: {cDepois} ({pDepois}%)
                    </span>
                  </div>
                  <div className="dual-bar-track">
                    <div
                      className="dual-bar-antes"
                      style={{ width: `${pAntes}%` }}
                      title={`Antes: ${pAntes}%`}
                    />
                    <div
                      className="dual-bar-depois"
                      style={{ width: `${pDepois}%` }}
                      title={`Depois: ${pDepois}%`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {entries.some((e) => e.surpresa.length > 0) && (
            <div className="notes-list-wrap">
              <h4 className="notes-list-title">Relatos recentes ("O que mais surpreendeu")</h4>
              <ul className="notes-list">
                {entries
                  .filter((e) => e.surpresa.length > 0)
                  .slice(0, 6)
                  .map((e) => (
                    <li key={e.id}>"{e.surpresa}"</li>
                  ))}
              </ul>
            </div>
          )}

          {total > 0 && (
            <div className="clear-row">
              {!confirmClear ? (
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setConfirmClear(true)}
                >
                  Limpar respostas desta sessão
                </button>
              ) : (
                <div className="confirm-clear-row">
                  <span>Apagar todas as {total} respostas salvas aqui?</span>
                  <button
                    type="button"
                    className="btn-danger-outline"
                    onClick={() => {
                      setEntries([]);
                      setConfirmClear(false);
                    }}
                  >
                    Confirmar limpeza
                  </button>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => setConfirmClear(false)}
                  >
                    Cancelar
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
