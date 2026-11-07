import { abletonStore } from "./ableton-store";
import { resetProjectState, songStore } from "./song-structure";
import { toast } from "./toast";

let running = false;

function waitFor(check: () => boolean, ms: number, subscribe: (fn: () => void) => () => void): Promise<boolean> {
  return new Promise((resolve) => {
    if (check()) return resolve(true);
    const timer = window.setTimeout(() => {
      unsub();
      resolve(false);
    }, ms);
    const unsub = subscribe(() => {
      if (check()) {
        window.clearTimeout(timer);
        unsub();
        resolve(true);
      }
    });
  });
}

/**
 * Reads the whole Live session again: reconnects (so every view re-reads
 * tracks, clips, devices and locators from scratch), forgets cached song
 * lists and reloads this project's songs, setlists and lyrics.
 */
export async function rescanSession(): Promise<void> {
  if (running) return;
  running = true;
  try {
    toast("Analizando la sesión de Live…");
    resetProjectState();
    abletonStore.getState().reconnect();
    // Let the old connection actually close before waiting for the new one.
    await waitFor(() => abletonStore.getState().status.kind !== "connected", 3000, abletonStore.subscribe);
    resetProjectState();
    const connected = await waitFor(
      () => abletonStore.getState().status.kind === "connected" && !!abletonStore.getState().client,
      15000,
      abletonStore.subscribe,
    );
    if (!connected) {
      toast("No se pudo conectar con Live para analizar la sesión");
      return;
    }
    const ready = await waitFor(() => songStore.getState().project.ready, 12000, songStore.subscribe);
    const { project, config } = songStore.getState();
    if (!ready) {
      toast("Sesión conectada; los datos del proyecto siguen cargando");
      return;
    }
    const name = project.name?.trim() || "proyecto sin guardar";
    const parts = [
      `${config.setlists.length} setlist${config.setlists.length === 1 ? "" : "s"}`,
      `${Object.keys(config.lyrics).length} letra${Object.keys(config.lyrics).length === 1 ? "" : "s"}`,
    ];
    toast(`Sesión analizada: ${name} · ${parts.join(" · ")}`);
  } finally {
    running = false;
  }
}
