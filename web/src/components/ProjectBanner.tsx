import { useState } from "react";
import { importLegacyData, legacyData, startEmptyProject, useProject } from "../lib/song-structure";
import { toast } from "../lib/toast";

/**
 * Shown when the open Live project has no DAW Remote data yet but this
 * device still has songs/setlists/lyrics from before data moved into each
 * project (v1.2): import them here, or start this project empty.
 */
export function ProjectBanner() {
  const project = useProject();
  const [busy, setBusy] = useState(false);
  if (!project.ready || !project.offerLegacy) return null;

  const { config, lyrics } = legacyData();
  const setlists = config?.setlists.length ?? 0;
  const lyricCount = Object.values(lyrics).filter((t) => t?.trim()).length;
  const name = project.name?.trim() || "este proyecto sin guardar";
  const what = [
    setlists ? `${setlists} setlist${setlists === 1 ? "" : "s"}` : null,
    config?.songTrack ? `pistas «${config.songTrack}»${config.partsTrack ? ` y «${config.partsTrack}»` : ""}` : null,
    lyricCount ? `${lyricCount} letra${lyricCount === 1 ? "" : "s"}` : null,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div
      role="region"
      aria-label="Datos de este proyecto"
      className="shrink-0 flex flex-wrap items-center gap-3"
      style={{
        padding: "12px 16px",
        background: "linear-gradient(180deg, #2a2110, #1d1709)",
        borderBottom: "1px solid #5a3c10",
        color: "var(--color-text-1)",
        fontSize: 14,
        lineHeight: 1.45,
      }}
    >
      <span style={{ flex: "1 1 320px", minWidth: 0 }}>
        <strong>{name}</strong> todavía no tiene datos de DAW Remote. Este iPad tiene los de antes ({what || "sin detalles"}).
        ¿Los usamos aquí o empiezas en limpio? Cada proyecto de Live guarda ahora sus propios setlists y letras.
      </span>
      <span className="flex gap-2">
        <button
          type="button"
          className="tactile"
          disabled={busy}
          style={{ height: 40, padding: "0 16px", fontWeight: 700, color: "var(--color-accent-cue)" }}
          onClick={async () => {
            setBusy(true);
            try {
              const r = await importLegacyData();
              toast(`Listo: ${r.setlists} setlists y ${r.lyrics} letras en este proyecto. Guarda el proyecto en Live.`);
            } finally {
              setBusy(false);
            }
          }}
        >
          Usar los de antes
        </button>
        <button
          type="button"
          className="tactile"
          disabled={busy}
          style={{ height: 40, padding: "0 16px" }}
          onClick={() => {
            startEmptyProject();
            toast("Proyecto nuevo, sin setlists ni letras");
          }}
        >
          Empezar en limpio
        </button>
      </span>
    </div>
  );
}
