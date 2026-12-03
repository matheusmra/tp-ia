import { useEffect, useState } from "react";
import { IconBook, IconCheck, IconLoupe } from "./components/Icons";
import { StationBias } from "./components/StationBias";
import { StationDiscussion } from "./components/StationDiscussion";
import { StationHits } from "./components/StationHits";
import { StationLimits } from "./components/StationLimits";
import { StationTrain } from "./components/StationTrain";
import { ensureModelsLoaded } from "./ml/cnnEngine";
import type { CatalogoResultados, StationId } from "./types";

interface StationDef {
  id: StationId;
  step: string;
  label: string;
  duration: string;
}

const STATIONS: StationDef[] = [
  { id: "treino", step: "1", label: "O que a IA estudou", duration: "5 min" },
  { id: "acertos", step: "2", label: "A IA acerta", duration: "5 min" },
  { id: "limites", step: "3", label: "Os limites", duration: "10 min" },
  { id: "vies", step: "4", label: "O viés", duration: "10 min" },
  { id: "conversa", step: "5", label: "Conversa e pesquisa", duration: "5-10 min" },
];

export default function App() {
  const [station, setStation] = useState<StationId>("treino");
  const [showGuide, setShowGuide] = useState<boolean>(false);
  const [catalogo, setCatalogo] = useState<CatalogoResultados | null>(null);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [modelsReady, setModelsReady] = useState<boolean>(false);
  const [modelError, setModelError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  useEffect(() => {
    fetch("/catalogo_resultados.json")
      .then((res) => {
        if (!res.ok) {
          throw new Error("Não foi possível carregar o catálogo da oficina.");
        }
        return res.json() as Promise<CatalogoResultados>;
      })
      .then((data) => setCatalogo(data))
      .catch((err) => {
        setCatalogError(
          err instanceof Error ? err.message : "Erro ao abrir os arquivos da oficina."
        );
      });

    ensureModelsLoaded()
      .then(() => setModelsReady(true))
      .catch(() => {
        setModelError("Falha ao inicializar os modelos no navegador.");
      });
  }, []);

  const readinessLabel = modelError
    ? "Erro nos modelos"
    : modelsReady
    ? isOnline
      ? "Pronto para uso offline"
      : "Rodando offline no aparelho"
    : "Carregando modelos...";

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand-group">
            <span className="brand-mark" aria-hidden="true">
              <IconLoupe className="icon-20" />
            </span>
            <div className="brand-titles">
              <h1 className="app-title">A IA acerta, erra... e nem sabe que errou</h1>
              <p className="app-subtitle">
                Oficina sobre limites e vieses com fotos de cães e gatos direto no aparelho
              </p>
            </div>
          </div>

          <div className="topbar-actions">
            <span
              className={`status-pill ${modelsReady ? "is-ready" : "is-loading"}`}
              role="status"
            >
              {modelsReady && <IconCheck className="icon-14" />}
              <span>{readinessLabel}</span>
            </span>

            <button
              type="button"
              className={`btn-guide-toggle ${showGuide ? "is-on" : ""}`}
              onClick={() => setShowGuide((prev) => !prev)}
              aria-pressed={showGuide}
            >
              <IconBook className="icon-16" />
              <span>{showGuide ? "Ocultar guia do mediador" : "Guia do mediador"}</span>
            </button>
          </div>
        </div>

        <nav className="station-nav" aria-label="Etapas da oficina">
          <div className="station-nav-inner">
            {STATIONS.map((item) => {
              const active = station === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`station-tab ${active ? "is-active" : ""}`}
                  onClick={() => setStation(item.id)}
                  aria-current={active ? "step" : undefined}
                >
                  <span className="station-num mono">{item.step}</span>
                  <span className="station-tab-text">
                    <strong>{item.label}</strong>
                    <small>{item.duration}</small>
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      <main className="main-workspace">
        {catalogError && (
          <div className="callout-strip tone-vermilion">{catalogError}</div>
        )}

        {!catalogo && !catalogError && (
          <div className="loading-bench">Preparando mesa de demonstração...</div>
        )}

        {catalogo && station === "treino" && (
          <StationTrain
            amostras={catalogo.amostras_treino}
            showGuide={showGuide}
            onNavigate={setStation}
          />
        )}

        {catalogo && station === "acertos" && (
          <StationHits
            acertos={catalogo.acertos}
            showGuide={showGuide}
            onNavigate={setStation}
          />
        )}

        {catalogo && station === "limites" && (
          <StationLimits
            limites={catalogo.limites}
            showGuide={showGuide}
            onNavigate={setStation}
          />
        )}

        {catalogo && station === "vies" && (
          <StationBias
            amostras={catalogo.amostras_treino}
            vies={catalogo.vies}
            resumo={catalogo.resumo_modelos}
            showGuide={showGuide}
            onNavigate={setStation}
          />
        )}

        {catalogo && station === "conversa" && (
          <StationDiscussion
            perguntas={catalogo.perguntas_conversa}
            fraseFinal={catalogo.frase_final}
            showGuide={showGuide}
          />
        )}
      </main>

      <footer className="app-footer">
        <div className="footer-inner">
          <span>
            Oficina extensionista de Inteligência Artificial: cálculo 100% local, sem envio de fotos.
          </span>
          <span className="mono">2 modelos locais (150x150 px)</span>
        </div>
      </footer>
    </div>
  );
}
