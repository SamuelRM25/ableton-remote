/**
 * Band screen (http://<computer>:39031/#banda=<key>): what the other
 * musicians see on their own phone or iPad. Read-only by design: no
 * transport, no navigation to the rest of the app, and the Live script
 * refuses any command that would change Live from this connection.
 *
 *   ┌ DAW REMOTE · Banda      [Escenario] [Letra] [Ambos]     Solo lectura ┐
 *   │                                                                      │
 *   │   stage view  ·  lyrics (karaoke)  ·  or both, stacked               │
 *   └──────────────────────────────────────────────────────────────────────┘
 */
import { useState } from "react";
import { useConnectionStatus, useLicense } from "../lib/hooks";
import { StageView } from "./StageView";
import { LyricsView } from "./LyricsView";
import { LogoMark } from "../components/Logo";

type Pane = "stage" | "lyrics" | "both";
const PANE_KEY = "daw-remote.band.pane";

function loadPane(): Pane {
  try {
    const v = localStorage.getItem(PANE_KEY);
    return v === "lyrics" || v === "both" ? v : "stage";
  } catch {
    return "stage";
  }
}

const TABS: [Pane, string][] = [
  ["stage", "Escenario"],
  ["lyrics", "Letra"],
  ["both", "Ambos"],
];

export function BandView() {
  const status = useConnectionStatus();
  const license = useLicense();
  const [pane, setPaneState] = useState<Pane>(loadPane);
  const setPane = (p: Pane) => {
    setPaneState(p);
    try {
      localStorage.setItem(PANE_KEY, p);
    } catch {
      // ignore
    }
  };

  const connected = status.kind === "connected";
  let notice: string | null = null;
  if (status.kind === "auth_failed") notice = "Este enlace de la banda ya no sirve. Pide que te muestren el código QR de nuevo.";
  else if (connected && license && !license.allowed) notice = "DAW Remote todavía no está activado en la computadora de Live.";
  else if (!connected) notice = status.kind === "connecting" || status.kind === "idle" ? "Conectando con Live…" : "Buscando la computadora de Live…";

  return (
    <div className="h-full w-full flex flex-col bg-bg text-text-1">
      <header
        className="shrink-0 flex items-center gap-2 sm:gap-3"
        style={{ padding: "6px 10px", background: "#101114", borderBottom: "1px solid rgba(255,255,255,0.06)" }}
      >
        <LogoMark size={26} />
        <span className="hidden sm:inline" style={{ fontFamily: "var(--font-display)", fontWeight: 700, letterSpacing: "0.14em", fontSize: 13 }}>
          <span style={{ color: "var(--color-accent-cue)" }}>DAW</span> REMOTE
        </span>
        <span className="label-cap hidden sm:inline" style={{ fontSize: 10, color: "var(--color-text-3)" }}>
          · Banda
        </span>
        <div className="flex-1 flex justify-center">
          <div role="tablist" aria-label="Elige qué ver" className="flex gap-1" style={{ background: "#0a0b0d", padding: 3, borderRadius: 10 }}>
            {TABS.map(([id, label]) => (
              <button
                key={id}
                role="tab"
                aria-selected={pane === id}
                onClick={() => setPane(id)}
                className={id === "both" ? "hidden md:block" : undefined}
                style={{
                  height: 34,
                  padding: "0 14px",
                  borderRadius: 8,
                  fontFamily: "var(--font-display)",
                  fontWeight: 700,
                  fontSize: 13,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: pane === id ? "#111" : "var(--color-text-2)",
                  background: pane === id ? "var(--color-accent-cue)" : "transparent",
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <span
          className="label-cap hidden sm:flex items-center gap-1.5"
          title="Solo lectura · no controla Live"
          style={{ fontSize: 10, color: "var(--color-text-3)" }}
        >
          <span aria-hidden style={{ width: 7, height: 7, borderRadius: "50%", background: connected ? "var(--color-accent-play)" : "var(--color-critical)" }} />
          Solo lectura
        </span>
      </header>

      <main className="flex-1 min-h-0 flex flex-col">
        {notice ? (
          <div className="flex-1 flex items-center justify-center" style={{ padding: 24, textAlign: "center" }}>
            <p style={{ maxWidth: 520, fontSize: 18, lineHeight: 1.5, color: "var(--color-text-2)" }}>{notice}</p>
          </div>
        ) : pane === "stage" ? (
          <StageView standalone band />
        ) : pane === "lyrics" ? (
          <LyricsView band />
        ) : (
          <div className="flex-1 min-h-0 flex flex-col md:flex-row">
            <div className="min-h-0 min-w-0" style={{ flex: "1 1 55%" }}>
              <StageView standalone band />
            </div>
            <div className="min-h-0 min-w-0 flex flex-col" style={{ flex: "1 1 45%", borderLeft: "1px solid rgba(255,255,255,0.08)" }}>
              <LyricsView band />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
