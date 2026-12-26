import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { lang } from "../lib/i18n";
import { useAbleton } from "../lib/hooks";
import { importLegacyData, legacyData, legacyHandled, useProject, useSongStructure, type SongItem } from "../lib/song-structure";
import { LedKey } from "../components/hw";
import { toast } from "../lib/toast";

/**
 * Lyrics, per song and per Live project.
 *
 *   - "Setlist": the songs of the chosen setlist, in order.
 *   - "Todas": every song in the set (plus lyrics whose song is gone).
 *
 * Karaoke: while the song plays, the text scrolls by itself. Lines like
 * "[Verso]" or "[Coro]" mark the parts; when they match the names of the
 * part clips, the scroll follows the parts bar by bar. Without them, it
 * follows the song from start to end.
 */

const MODE_KEY = "ableton-remote.lyrics.mode";
const SIZE_KEY = "ableton-remote.lyrics.size";
const HEADER_RE = /^\s*\[(.+?)\]\s*$/;

type Mode = "setlist" | "all";

interface Line {
  text: string;
  /** Index among the lines that carry text (−1 for blanks and headers). */
  n: number;
}
interface Section {
  title: string | null;
  lines: Line[];
  /** Index of its first text line in the whole song. */
  first: number;
  count: number;
}

function parseLyrics(text: string): { sections: Section[]; total: number; hasHeaders: boolean } {
  const sections: Section[] = [];
  let cur: Section = { title: null, lines: [], first: 0, count: 0 };
  let n = 0;
  let hasHeaders = false;
  for (const raw of text.replace(/\r\n?/g, "\n").split("\n")) {
    const m = raw.match(HEADER_RE);
    if (m) {
      hasHeaders = true;
      if (cur.lines.length || cur.title !== null) sections.push(cur);
      cur = { title: m[1].trim(), lines: [], first: n, count: 0 };
      continue;
    }
    const t = raw.trimEnd();
    if (t.trim()) {
      cur.lines.push({ text: t, n });
      cur.count += 1;
      n += 1;
    } else {
      cur.lines.push({ text: "", n: -1 });
    }
  }
  if (cur.lines.length || cur.title !== null) sections.push(cur);
  return { sections, total: n, hasHeaders };
}

/** "Coro 2" → "coro 2" (exact match). */
const exact = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
/** "Coro 2", "Coro x2" → "coro" (loose match, for a part written once). */
const loose = (s: string) => exact(s).replace(/\s*(x\s*\d+|\d+)$/, "").trim();

/** Common part names, offered as buttons while editing. */
const COMMON_PARTS =
  lang === "en"
    ? ["Intro", "Verse", "Verse 2", "Verse 3", "Pre-chorus", "Chorus", "Chorus 2", "Post-chorus", "Bridge",
       "Interlude", "Instrumental", "Solo", "Vamp", "Tag", "Outro", "Ending"]
    : ["Intro", "Verso", "Verso 2", "Verso 3", "Pre-coro", "Coro", "Coro 2", "Post-coro", "Puente",
       "Interludio", "Instrumental", "Solo", "Vamp", "Tag", "Outro", "Final"];

function readPref<T extends string | number>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    if (v === null) return fallback;
    return (typeof fallback === "number" ? Number(v) || fallback : v) as T;
  } catch {
    return fallback;
  }
}
function writePref(key: string, v: string | number) {
  try {
    localStorage.setItem(key, String(v));
  } catch {
    // ignore
  }
}

/**
 * Lyrics, karaoke style. With `band`, a read-only version for the band
 * screen: always follows the song Live is playing, no song list, no editing.
 */
export function LyricsView({ band = false }: { band?: boolean } = {}) {
  const client = useAbleton();
  const st = useSongStructure(client);
  const project = useProject();
  const { config } = st;

  const [modeState, setModeState] = useState<Mode>(() => (readPref<string>(MODE_KEY, "setlist") === "all" ? "all" : "setlist"));
  const mode: Mode = band ? "all" : modeState;
  const setMode = (m: Mode) => {
    setModeState(m);
    writePref(MODE_KEY, m);
  };
  const [size, setSizeState] = useState<number>(() => readPref(SIZE_KEY, 32));
  const setSize = (n: number) => {
    const v = Math.max(18, Math.min(64, n));
    setSizeState(v);
    writePref(SIZE_KEY, v);
  };
  const [followState, setFollow] = useState(true);
  const follow = band || followState;
  const [selName, setSelName] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");

  // ---- Song list ----------------------------------------------------
  const allSongs = st.allSongs ?? [];
  const setlist = st.activeSetlist;
  const listSongs: SongItem[] = mode === "setlist" ? st.setSongs : allSongs;
  const orphanNames = useMemo(
    () =>
      mode === "all"
        ? Object.keys(config.lyrics)
            .filter((n) => config.lyrics[n]?.trim() && !allSongs.some((s) => s.name === n))
            .sort((a, b) => a.localeCompare(b))
        : [],
    [mode, config.lyrics, allSongs],
  );

  const playing = st.playingSong;
  const playingName = playing?.name ?? null;

  // Which song to show: the one playing (when following Live), else keep
  // the current choice, else the first of the list.
  useEffect(() => {
    if (editing) return;
    const inList = (n: string) => listSongs.some((s) => s.name === n) || orphanNames.includes(n);
    let next = selName && inList(selName) ? selName : listSongs[0]?.name ?? orphanNames[0] ?? null;
    if (follow && playingName && (mode === "all" || listSongs.some((s) => s.name === playingName))) next = playingName;
    if (next !== selName) setSelName(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [follow, editing, playingName, mode, listSongs.length, orphanNames.length, setlist?.id]);

  const song = allSongs.find((s) => s.name === selName) ?? null;
  const text = selName ? config.lyrics[selName] ?? "" : "";
  const parsed = useMemo(() => parseLyrics(text), [text]);

  /** The part clips inside a song, in order, with their ends. */
  const partsOf = (s: SongItem | null): SongItem[] => {
    if (!s || !st.parts) return [];
    const end = st.songEnd(s);
    const inside = st.parts.filter((p) => p.pos >= s.pos - 0.001 && p.pos < end - 0.001).sort((a, b) => a.pos - b.pos);
    return inside.map((p, i) => (p.end === undefined ? { ...p, end: inside[i + 1]?.pos ?? end } : p));
  };
  const songParts = useMemo(() => partsOf(song), [song, st.parts, allSongs]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- Karaoke position ------------------------------------------------
  const isLive = !!song && !!playing && playing.key === song.key && (st.clock.isPlaying || st.clock.beats > 0);
  const beats = st.clock.beats;

  const karaoke = useMemo(() => {
    if (!isLive || !song || parsed.total === 0) return null;
    // Part being played and how far into it we are.
    let partIdx = -1;
    let frac = 0;
    if (song.source === "arrangement") {
      partIdx = songParts.findIndex((p) => beats >= p.pos - 0.001 && beats < (p.end ?? Infinity) - 0.001);
      if (partIdx >= 0) {
        const p = songParts[partIdx];
        const len = (p.end ?? p.pos) - p.pos;
        frac = len > 0 ? Math.min(0.999, Math.max(0, (beats - p.pos) / len)) : 0;
      }
    } else if (st.playingPartKey) {
      partIdx = songParts.findIndex((p) => p.key === st.playingPartKey);
    }

    // Match parts to "[Name]" sections in order (a chorus written once is reused).
    if (parsed.hasHeaders && partIdx >= 0) {
      let j = 0;
      let section = -1;
      const find = (from: number, f: (t: string) => string, name: string) =>
        parsed.sections.findIndex((sct, idx) => idx >= from && sct.title !== null && f(sct.title) === name);
      for (let i = 0; i <= partIdx; i++) {
        const e = exact(songParts[i].name);
        const l = loose(songParts[i].name);
        // Next section with the same name; else the same name earlier (a
        // chorus written once); else a looser match ("Coro 2" → "Coro").
        let k = find(j, exact, e);
        if (k < 0) k = find(0, exact, e);
        if (k < 0) k = find(j, loose, l);
        if (k < 0) k = find(0, loose, l);
        if (i === partIdx) section = k;
        if (k >= 0) j = k + 1;
      }
      if (section >= 0) {
        const sct = parsed.sections[section];
        const line = sct.count > 0 ? sct.first + Math.min(sct.count - 1, Math.floor(frac * sct.count)) : -1;
        return { section, line, partName: songParts[partIdx].name };
      }
    }

    // No matching headers: spread the whole song over its lines.
    if (song.source === "arrangement") {
      const end = st.songEnd(song);
      if (Number.isFinite(end) && end > song.pos) {
        const f = Math.min(0.999, Math.max(0, (beats - song.pos) / (end - song.pos)));
        const line = Math.floor(f * parsed.total);
        const section = parsed.sections.findIndex((s) => line >= s.first && line < s.first + s.count);
        return { section, line, partName: partIdx >= 0 ? songParts[partIdx].name : null };
      }
    }
    return null;
  }, [isLive, song, parsed, songParts, beats, st.playingPartKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- Auto scroll ------------------------------------------------------
  const scroller = useRef<HTMLDivElement>(null);
  const lineRefs = useRef(new Map<number, HTMLElement>());
  const pausedUntil = useRef(0);
  const [paused, setPaused] = useState(false);
  const target = useRef<number | null>(null);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    if (!karaoke || karaoke.line < 0) {
      target.current = null;
      return;
    }
    const lineEl = lineRefs.current.get(karaoke.line);
    if (lineEl) target.current = Math.max(0, lineEl.offsetTop - el.clientHeight * 0.32);
  }, [karaoke?.line, karaoke?.section, size]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let raf = 0;
    const step = () => {
      const el = scroller.current;
      if (el && target.current !== null && Date.now() > pausedUntil.current) {
        const d = target.current - el.scrollTop;
        if (Math.abs(d) > 1) el.scrollTop += d * 0.12;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  // New song: start at the top.
  useEffect(() => {
    if (scroller.current) scroller.current.scrollTop = 0;
    lineRefs.current.clear();
  }, [selName]);

  const onManualScroll = () => {
    if (!karaoke) return;
    pausedUntil.current = Date.now() + 6000;
    setPaused(true);
    window.setTimeout(() => setPaused(Date.now() < pausedUntil.current), 6100);
  };

  // ---- Editing ----------------------------------------------------------
  function startEdit() {
    if (!selName) return;
    setDraft(text);
    lastCaret.current = null;
    setEditing(true);
  }
  function save() {
    if (!selName) return;
    const next = { ...config.lyrics };
    if (draft.trim()) next[selName] = draft.replace(/\s+$/, "");
    else delete next[selName];
    st.setConfig({ ...config, lyrics: next });
    setEditing(false);
    toast(`Letra guardada en «${project.name?.trim() || "proyecto sin guardar"}». Guarda el proyecto en Live (⌘S) para que quede en el archivo.`);
  }
  const editor = useRef<HTMLTextAreaElement>(null);
  const caret = useRef<number | null>(null);
  // Leave the cursor right under the part just inserted, ready to type.
  /** Where the cursor was last (tapping a part button can blur the box on iPad). */
  const lastCaret = useRef<number | null>(null);
  /** Scroll positions to keep while a part is inserted. */
  const keepScroll = useRef<{ box: number; page: number } | null>(null);
  const rememberCaret = () => {
    const ta = editor.current;
    if (ta) lastCaret.current = ta.selectionStart;
  };
  useLayoutEffect(() => {
    const ta = editor.current;
    if (ta && caret.current !== null) {
      ta.focus({ preventScroll: true });
      ta.setSelectionRange(caret.current, caret.current);
      lastCaret.current = caret.current;
      caret.current = null;
    }
    // Stay exactly where you were: never jump to the end of the lyrics.
    if (ta && keepScroll.current) {
      ta.scrollTop = keepScroll.current.box;
      if (scroller.current) scroller.current.scrollTop = keepScroll.current.page;
      keepScroll.current = null;
    }
  }, [draft]);
  /** Puts "[Name]" on its own line where the cursor is. */
  function insertPart(name: string) {
    const ta = editor.current;
    const at = Math.min(draft.length, lastCaret.current ?? ta?.selectionStart ?? draft.length);
    const before = draft.slice(0, at);
    const after = draft.slice(at);
    const lead = before === "" ? "" : before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
    const tag = `${lead}[${name}]\n`;
    const next = before + tag + after.replace(/^\n/, "");
    keepScroll.current = { box: ta?.scrollTop ?? 0, page: scroller.current?.scrollTop ?? 0 };
    caret.current = (before + tag).length;
    setDraft(next);
  }
  function askCustomPart() {
    const name = window.prompt("Nombre de la parte (igual al nombre del clip en Live):", "");
    if (name && name.trim()) insertPart(name.trim().replace(/[[\]]/g, ""));
  }
  function insertParts() {
    const names = songParts.map((p) => p.name).filter(Boolean);
    if (names.length === 0) {
      toast("Esta canción no tiene partes en la pista de partes");
      return;
    }
    const headers = names.map((n) => `[${n}]\n`).join("\n");
    setDraft((d) => (d.trim() ? `${d.trimEnd()}\n\n${headers}` : headers));
  }

  const legacy = useMemo(() => legacyData(), []);
  const legacyCount = Object.values(legacy.lyrics).filter((t) => t?.trim()).length;
  const canRecover = !band && legacyCount > 0 && !legacyHandled() && Object.keys(config.lyrics).length === 0 && !project.offerLegacy;

  if (!client) return <Empty>Sin conexión con Live</Empty>;
  if (!project.ready) return <Empty>Leyendo el proyecto de Live…</Empty>;

  const songsReady = st.songsState.kind === "ready";
  const listEmpty = listSongs.length === 0 && orphanNames.length === 0;
  const songNumber = (name: string) => listSongs.findIndex((s) => s.name === name) + 1;

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      {!band && (
      <div
        className="shrink-0 flex flex-wrap items-center gap-2"
        style={{ padding: "10px 14px", background: "var(--color-surface-1)", borderBottom: "1px solid var(--color-border)" }}
      >
        <LedKey size="md" color="cue" active={mode === "setlist"} label="Setlist" onClick={() => setMode("setlist")} />
        <LedKey size="md" color="cue" active={mode === "all"} label="Todas" onClick={() => setMode("all")} />
        {mode === "setlist" && config.setlists.length > 0 && (
          <label className="flex items-center gap-2" style={{ marginLeft: 4 }}>
            <span className="sr-only">Setlist</span>
            <select
              value={setlist?.id ?? ""}
              onChange={(e) => st.setConfig({ ...config, activeSetlist: e.target.value || null })}
              className="tactile"
              style={{ height: 40, padding: "0 10px", fontSize: 15, maxWidth: 240, color: "var(--color-text-1)", background: "var(--color-surface-3)" }}
            >
              {config.setlists.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="flex-1" />
        <LedKey
          size="md"
          color="play"
          variant="ring"
          active={follow}
          label="Seguir a Live"
          title="Muestra la canción que suena y baja la letra sola"
          onClick={() => setFollow((f) => !f)}
        />
        <LedKey size="md" label="A−" title="Letra más chica" onClick={() => setSize(size - 4)} width={48} />
        <LedKey size="md" label="A+" title="Letra más grande" onClick={() => setSize(size + 4)} width={48} />
        {editing ? (
          <>
            <LedKey size="md" color="play" active label="Guardar" onClick={save} />
            <LedKey size="md" label="Cancelar" onClick={() => setEditing(false)} />
          </>
        ) : (
          <LedKey size="md" label="Editar" disabled={!selName} onClick={startEdit} />
        )}
      </div>
      )}

      {canRecover && (
        <div className="shrink-0 flex flex-wrap items-center gap-3" style={{ padding: "10px 16px", background: "#1d1709", borderBottom: "1px solid #5a3c10", fontSize: 14 }}>
          <span style={{ flex: "1 1 260px" }}>Este iPad tiene {legacyCount} letras de la versión anterior. ¿Las traemos a este proyecto?</span>
          <button
            type="button"
            className="tactile"
            style={{ height: 38, padding: "0 14px", color: "var(--color-accent-cue)", fontWeight: 700 }}
            onClick={async () => {
              const r = await importLegacyData(false);
              toast(`${r.lyrics} letras recuperadas. Revisa sus nombres en «Todas».`);
              setMode("all");
            }}
          >
            Recuperar letras
          </button>
        </div>
      )}

      <div className="flex-1 min-h-0 flex">
        {/* Song list */}
        {!band && (
        <nav
          aria-label="Canciones"
          className="shrink-0 overflow-y-auto scroll-touch hidden md:block"
          style={{ width: 250, borderRight: "1px solid var(--color-border)", background: "var(--color-surface-1)" }}
        >
          {mode === "setlist" && setlist && (
            <div className="label-cap" style={{ fontSize: 10, padding: "12px 14px 6px" }}>
              {setlist.name}
            </div>
          )}
          <ul style={{ listStyle: "none", margin: 0, padding: "4px 8px 12px" }}>
            {listSongs.map((s, i) => (
              <SongRow
                key={s.key}
                num={mode === "setlist" ? i + 1 : null}
                name={s.name}
                active={s.name === selName}
                playing={s.key === playing?.key}
                hasLyrics={!!config.lyrics[s.name]?.trim()}
                onClick={() => {
                  setSelName(s.name);
                  setEditing(false);
                  if (playingName && s.name !== playingName) setFollow(false);
                }}
              />
            ))}
            {orphanNames.length > 0 && (
              <li className="label-cap" style={{ fontSize: 10, padding: "14px 6px 6px" }}>
                Letras sin canción en este proyecto
              </li>
            )}
            {orphanNames.map((n) => (
              <SongRow
                key={`o:${n}`}
                num={null}
                name={n}
                active={n === selName}
                playing={false}
                hasLyrics
                onClick={() => {
                  setSelName(n);
                  setEditing(false);
                  setFollow(false);
                }}
              />
            ))}
          </ul>
        </nav>
        )}

        {/* Lyrics */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Narrow screens: song picker */}
          {!band && (
          <div className="md:hidden shrink-0" style={{ padding: "8px 12px", borderBottom: "1px solid var(--color-border)" }}>
            <select
              aria-label="Canción"
              value={selName ?? ""}
              onChange={(e) => {
                setSelName(e.target.value || null);
                setFollow(false);
              }}
              className="tactile w-full"
              style={{ height: 40, padding: "0 10px", fontSize: 15, color: "var(--color-text-1)", background: "var(--color-surface-3)" }}
            >
              {listSongs.map((s, i) => (
                <option key={s.key} value={s.name}>
                  {mode === "setlist" ? `${i + 1}. ` : ""}
                  {s.name}
                </option>
              ))}
              {orphanNames.map((n) => (
                <option key={`o:${n}`} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
          )}

          {selName && (
            <div className="shrink-0 flex items-center gap-3" style={{ padding: "12px 20px 8px" }}>
              {mode === "setlist" && songNumber(selName) > 0 && (
                <span className="value-mono" style={{ fontSize: 13, color: "var(--color-text-3)" }}>
                  {songNumber(selName)} / {listSongs.length}
                </span>
              )}
              <h2 translate="no" style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 700, letterSpacing: "0.02em" }} className="truncate">
                {selName}
              </h2>
              {isLive && <span className="label-cap" style={{ fontSize: 10, color: "var(--color-accent-play)" }}>● En vivo{karaoke?.partName ? ` · ${karaoke.partName}` : ""}</span>}
              <div className="flex-1" />
              {band && (
                <>
                  <LedKey size="sm" label="A−" title="Letra más chica" onClick={() => setSize(size - 4)} width={44} />
                  <LedKey size="sm" label="A+" title="Letra más grande" onClick={() => setSize(size + 4)} width={44} />
                </>
              )}
              {paused && karaoke && (
                <LedKey
                  size="sm"
                  color="play"
                  label="Volver a seguir"
                  onClick={() => {
                    pausedUntil.current = 0;
                    setPaused(false);
                  }}
                />
              )}
            </div>
          )}

          <div
            ref={scroller}
            className="flex-1 min-h-0 overflow-y-auto scroll-touch"
            style={{ position: "relative" }}
            onWheel={onManualScroll}
            onTouchMove={onManualScroll}
          >
            {!songsReady && listEmpty ? (
              <Empty>Leyendo canciones…</Empty>
            ) : listEmpty ? (
              <Empty>
                {mode === "setlist"
                  ? config.setlists.length === 0
                    ? "Arma un setlist en Setlist → Armar, o toca «Todas»"
                    : "Este setlist no tiene canciones de este proyecto"
                  : config.songTrack
                    ? "No hay canciones en la pista de canciones"
                    : "Elige la pista de canciones en Setlist → Armar"}
              </Empty>
            ) : editing ? (
              <div className="h-full flex flex-col" style={{ padding: "0 20px 20px" }}>
                <div style={{ padding: "4px 0 10px", display: "flex", flexDirection: "column", gap: 8 }}>
                  <p style={{ margin: 0, fontSize: 13, color: "var(--color-text-2)", lineHeight: 1.5 }}>
                    Pon el cursor donde empieza cada parte y toca su botón. Así la letra baja sola, a tiempo con los clips
                    de partes de Live. Se guarda en el proyecto{" "}
                    <strong style={{ color: "var(--color-text-1)" }}>{project.name?.trim() || "sin guardar"}</strong>.
                  </p>
                  {songParts.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Partes de esta canción" onMouseDown={(e) => e.preventDefault()}>
                      <span className="label-cap" style={{ fontSize: 10, marginRight: 4 }}>Esta canción</span>
                      {Array.from(new Set(songParts.map((p) => p.name).filter(Boolean))).map((n) => (
                        <LedKey key={`s:${n}`} size="sm" color="cue" active label={n} onClick={() => insertPart(n)} />
                      ))}
                      <LedKey size="sm" label="Todas en orden" title="Agrega todas las partes de la canción, en orden" onClick={insertParts} />
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Partes comunes" onMouseDown={(e) => e.preventDefault()}>
                    <span className="label-cap" style={{ fontSize: 10, marginRight: 4 }}>Comunes</span>
                    {COMMON_PARTS.map((n) => (
                      <LedKey key={`c:${n}`} size="sm" label={n} onClick={() => insertPart(n)} />
                    ))}
                    <LedKey size="sm" label="+ Otra…" onClick={askCustomPart} />
                  </div>
                </div>
                <textarea
                  ref={editor}
                  value={draft}
                  onChange={(e) => {
                    setDraft(e.target.value);
                    lastCaret.current = e.target.selectionStart;
                  }}
                  onSelect={rememberCaret}
                  onKeyUp={rememberCaret}
                  onClick={rememberCaret}
                  onBlur={rememberCaret}
                  autoFocus
                  aria-label={`Letra de ${selName}`}
                  placeholder={"Escribe la letra. Para marcar una parte, toca su botón de arriba."}
                  className="flex-1 w-full well"
                  style={{
                    padding: 18,
                    color: "var(--color-text-1)",
                    fontFamily: "var(--font-sans)",
                    fontSize: 20,
                    lineHeight: 1.6,
                    resize: "none",
                    outline: "none",
                  }}
                />
              </div>
            ) : text.trim() ? (
              <div className="mx-auto" style={{ maxWidth: 900, padding: "8px 24px 55vh" }}>
                {parsed.sections.map((sct, si) => {
                  const current = karaoke?.section === si;
                  return (
                    <section key={si} translate="no" style={{ marginBottom: size * 0.9 }}>
                      {sct.title !== null && (
                        <div
                          className="label-cap"
                          style={{
                            fontSize: Math.max(11, size * 0.38),
                            marginBottom: size * 0.25,
                            color: current ? "var(--color-accent-cue)" : "var(--color-text-3)",
                            textShadow: current ? "0 0 10px rgba(255,178,62,0.5)" : undefined,
                          }}
                        >
                          {sct.title}
                        </div>
                      )}
                      {sct.lines.map((ln, li) => {
                        if (ln.n < 0) return <div key={li} style={{ height: size * 0.6 }} aria-hidden />;
                        const isLine = karaoke?.line === ln.n;
                        const past = karaoke ? ln.n < karaoke.line : false;
                        return (
                          <p
                            key={li}
                            ref={(el) => {
                              if (el) lineRefs.current.set(ln.n, el);
                              else lineRefs.current.delete(ln.n);
                            }}
                            style={{
                              margin: 0,
                              fontSize: size,
                              lineHeight: 1.35,
                              fontWeight: isLine ? 700 : 500,
                              color: isLine ? "var(--color-text-1)" : karaoke ? (past ? "var(--color-text-3)" : "var(--color-text-2)") : "var(--color-text-1)",
                              opacity: karaoke && !isLine && !current ? 0.55 : 1,
                              transition: "color 200ms, opacity 200ms",
                              padding: `${size * 0.08}px 0`,
                              borderLeft: isLine ? "4px solid var(--color-accent-cue)" : "4px solid transparent",
                              paddingLeft: 14,
                              marginLeft: -18,
                            }}
                          >
                            {ln.text}
                          </p>
                        );
                      })}
                    </section>
                  );
                })}
              </div>
            ) : (
              <Empty>
                {band
                  ? selName
                    ? "Esta canción todavía no tiene letra."
                    : "Esperando la primera canción…"
                  : selName
                    ? "Esta canción no tiene letra. Toca Editar para escribirla."
                    : "Elige una canción"}
              </Empty>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function SongRow({
  num,
  name,
  active,
  playing,
  hasLyrics,
  onClick,
}: {
  num: number | null;
  name: string;
  active: boolean;
  playing: boolean;
  hasLyrics: boolean;
  onClick: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        aria-current={active ? "true" : undefined}
        className="w-full flex items-center gap-2 text-left"
        style={{
          minHeight: 44,
          padding: "6px 10px",
          borderRadius: 8,
          background: active ? "var(--color-surface-3)" : "transparent",
          color: active ? "var(--color-text-1)" : "var(--color-text-2)",
          fontSize: 15,
          fontWeight: active ? 600 : 500,
        }}
      >
        {num !== null && (
          <span className="value-mono" style={{ fontSize: 12, width: 20, color: "var(--color-text-3)" }}>
            {num}
          </span>
        )}
        <span className="truncate flex-1">{name}</span>
        {playing && <span aria-label="Sonando" style={{ width: 8, height: 8, borderRadius: 4, background: "var(--color-accent-play)", boxShadow: "0 0 6px var(--color-accent-play)" }} />}
        {!hasLyrics && (
          <span className="label-cap" style={{ fontSize: 9, color: "var(--color-text-3)" }}>
            sin letra
          </span>
        )}
      </button>
    </li>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-full flex items-center justify-center" style={{ padding: 24, textAlign: "center" }}>
      <span style={{ color: "var(--color-text-3)", fontSize: 15, maxWidth: 420 }}>{children}</span>
    </div>
  );
}
