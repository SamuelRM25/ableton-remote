import { useRef, useState } from "react";
import { useAbleton } from "../lib/hooks";
import { downloadBackup, makeBackup, restoreBackup } from "../lib/backup";
import { toast } from "../lib/toast";
import { LedKey } from "./hw";
import { importLegacyData, legacyData } from "../lib/song-structure";

/** Export / import every bit of app data as a single JSON file. */
export function BackupPanel({ compact }: { compact?: boolean }) {
  const client = useAbleton();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);

  async function exportAll() {
    setBusy(true);
    try {
      downloadBackup(await makeBackup(client));
      toast("Respaldo descargado");
    } catch {
      toast("No se pudo crear el respaldo");
    } finally {
      setBusy(false);
    }
  }

  async function importAll(file: File) {
    setBusy(true);
    try {
      const r = await restoreBackup(client, await file.text());
      toast(`Respaldo restaurado (${r.local} datos${r.live ? ` + ${r.live} en Live` : ""}). Recargando…`);
      window.setTimeout(() => window.location.reload(), 1200);
    } catch (e) {
      toast(e instanceof Error ? e.message : "No se pudo leer el respaldo");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {!compact && (
        <p style={{ margin: 0, fontSize: 13, color: "var(--color-text-2)", lineHeight: 1.55 }}>
          Cada proyecto de Live tiene sus propios setlists, BPMs, pistas, partes y letras: se guardan dentro del
          proyecto (se conservan cuando lo guardas con ⌘S en Live), con una copia en este iPad. El respaldo es un
          archivo con todo, para guardarlo en Archivos/iCloud o pasarlo a otro dispositivo o a otro proyecto.
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <LedKey size="md" color="play" active={!busy} disabled={busy} label="Descargar respaldo" onClick={() => void exportAll()} />
        <LedKey size="md" disabled={busy} label="Restaurar respaldo…" onClick={() => fileRef.current?.click()} />
        {(legacyData().config || Object.keys(legacyData().lyrics).length > 0) && (
          <LedKey
            size="md"
            disabled={busy || !client}
            label="Traer datos de la versión anterior"
            title="Copia a este proyecto los setlists y letras que este iPad tenía antes de la versión 1.2"
            onClick={async () => {
              if (!confirm("¿Copiar a este proyecto de Live los setlists, pistas y letras que este iPad tenía antes? Reemplaza los setlists de este proyecto.")) return;
              const r = await importLegacyData(true);
              toast(`${r.setlists} setlists y ${r.lyrics} letras copiados a este proyecto. Guárdalo en Live.`);
            }}
          />
        )}
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          style={{ display: "none" }}
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (f) void importAll(f);
          }}
        />
      </div>
    </div>
  );
}
