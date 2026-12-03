import { IconBook } from "./Icons";

interface FacilitatorNoteProps {
  visible: boolean;
  timing: string;
  sayAloud: string;
  technicalNote: string;
}

export function FacilitatorNote({
  visible,
  timing,
  sayAloud,
  technicalNote,
}: FacilitatorNoteProps) {
  if (!visible) return null;

  return (
    <aside className="facilitator-strip" aria-label="Guia do mediador">
      <div className="facilitator-head">
        <span className="facilitator-title">
          <IconBook className="icon-16" />
          Guia do mediador ({timing})
        </span>
      </div>
      <div className="facilitator-grid">
        <div>
          <span className="facilitator-label">Sugestão de fala (sem jargões):</span>
          <p className="facilitator-text">"{sayAloud}"</p>
        </div>
        <div>
          <span className="facilitator-label">Nota técnica para o grupo:</span>
          <p className="facilitator-text">{technicalNote}</p>
        </div>
      </div>
    </aside>
  );
}
