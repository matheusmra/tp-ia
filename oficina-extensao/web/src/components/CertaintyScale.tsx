interface CertaintyScaleProps {
  label: string;
  probDog: number;
  tone: "teal" | "vermilion" | "ochre";
  verdictBadge?: string;
  compact?: boolean;
}

const SCALE_TICKS = [0, 25, 50, 75, 100];

export function CertaintyScale({
  label,
  probDog,
  tone,
  verdictBadge,
  compact = false,
}: CertaintyScaleProps) {
  const clampedDog = Math.min(1, Math.max(0, probDog));
  const probCat = 1 - clampedDog;
  const predictedClass = clampedDog >= 0.5 ? "Cachorro" : "Gato";
  const certaintyPct = Math.max(clampedDog, probCat) * 100;
  const dogPct = clampedDog * 100;
  const catPct = probCat * 100;

  // Position of the scale pointer from 0% (pure Gato left) to 100% (pure Cachorro right)
  const markerLeftPct = Math.min(97, Math.max(3, dogPct));

  return (
    <div className={`certainty-block certainty-${tone} ${compact ? "is-compact" : ""}`}>
      <div className="certainty-head">
        <div>
          <span className="certainty-model-name">{label}</span>
          <div className="certainty-answer-row">
            <strong className="certainty-class">{predictedClass}</strong>
            <span className="certainty-pct mono">
              {certaintyPct.toFixed(1)}% de certeza
            </span>
          </div>
        </div>
        {verdictBadge && <span className={`verdict-pill tone-${tone}`}>{verdictBadge}</span>}
      </div>

      <div
        className="scale-track-wrap"
        role="img"
        aria-label={`Régua de decisão forçada entre Gato e Cachorro: ${predictedClass} com ${certaintyPct.toFixed(
          1
        )}% de certeza.`}
      >
        <div className="scale-labels-row">
          <span className={predictedClass === "Gato" ? "is-active-side" : ""}>
            Gato ({catPct.toFixed(1)}%)
          </span>
          <span className="scale-center-note">Sem opção "Não sei"</span>
          <span className={predictedClass === "Cachorro" ? "is-active-side" : ""}>
            Cachorro ({dogPct.toFixed(1)}%)
          </span>
        </div>

        <div className="scale-track">
          <div className="scale-half-left" />
          <div className="scale-half-right" />
          <div className="scale-midline" />
          <div
            className="scale-pointer"
            style={{ left: `${markerLeftPct}%` }}
          />
        </div>

        <div className="scale-ticks mono" aria-hidden="true">
          {SCALE_TICKS.map((tick) => (
            <span key={tick} className="scale-tick-mark">
              {tick}%
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
