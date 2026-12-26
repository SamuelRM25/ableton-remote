/**
 * Band screen: http://<computer>:39031/#banda=<key>
 *
 * The other musicians open that link (QR in Settings → Connect another
 * device). They see the stage view and the lyrics, and their connection is
 * read-only: the Live script refuses anything that would change Live.
 */
const KEY = "daw-remote.band.key";

export const isBandHash = (hash: string) => /^#banda\b/i.test(hash);

/** True when this page was opened as the band screen. */
export const bandMode = isBandHash(window.location.hash);

/** The band key from the link (remembered, so the musician can reopen #banda). */
export function bandKey(): string | null {
  const m = window.location.hash.match(/^#banda=([A-Za-z0-9]+)/i);
  try {
    if (m) localStorage.setItem(KEY, m[1]);
    return m?.[1] ?? localStorage.getItem(KEY);
  } catch {
    return m?.[1] ?? null;
  }
}

/** The link for the QR code. */
export function bandUrl(base: string, key: string | null): string {
  return `${base.replace(/\/?$/, "/")}#banda${key ? `=${key}` : ""}`;
}
