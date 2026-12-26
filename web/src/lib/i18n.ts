/**
 * Language of the app: Spanish (the source) or English.
 *
 * The UI is written in Spanish. In English, a MutationObserver translates the
 * text the app renders (text nodes and the title / placeholder / aria-label
 * attributes) with the dictionary in i18n-en.ts, so components stay as they
 * are. Keys are the Spanish text; "{0}", "{1}"… stand for variable parts.
 *
 * What the musician names in Live (songs, parts, tracks) must never be
 * translated: wrap it in an element with translate="no" when it could
 * collide with a dictionary entry. Code that builds text outside the DOM
 * (confirm, prompt, default names) calls t() directly.
 */
import { EN } from "./i18n-en";

export type Lang = "es" | "en";
export type LangPref = "auto" | Lang;

const KEY = "daw-remote.lang";

export function langPref(): LangPref {
  try {
    const v = localStorage.getItem(KEY);
    return v === "es" || v === "en" ? v : "auto";
  } catch {
    return "auto";
  }
}

function detect(): Lang {
  const q = new URLSearchParams(window.location.search).get("lang");
  if (q === "es" || q === "en") return q;
  const p = langPref();
  if (p !== "auto") return p;
  const list = navigator.languages?.length ? navigator.languages : [navigator.language || "es"];
  return list.some((l) => /^es\b/i.test(l)) ? "es" : "en";
}

export const lang: Lang = detect();

/** Saves the choice and reloads, so every screen starts in the new language. */
export function setLangPref(p: LangPref) {
  try {
    if (p === "auto") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, p);
  } catch {
    // ignore
  }
  const url = new URL(window.location.href);
  url.searchParams.delete("lang");
  window.location.replace(url.toString());
}

/* ------------------------------------------------------------------ */
/* Lookup                                                              */
/* ------------------------------------------------------------------ */

const exact = new Map<string, string>();
const patterns: { re: RegExp; to: string }[] = [];
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

for (const [es, en] of Object.entries(EN)) {
  if (/\{\d\}/.test(es)) {
    const re = new RegExp("^" + escape(es).replace(/\\\{(\d)\\\}/g, "(?<g$1>.+?)") + "$", "s");
    patterns.push({ re, to: en });
  } else {
    exact.set(es, en);
  }
}
// Longer (more specific) patterns first.
patterns.sort((a, b) => b.re.source.length - a.re.source.length);

const produced = new Set<string>();
const misses = new Set<string>();
const LETTERS = /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ¿¡]{2}/;

function lookup(s: string, depth = 0): string | null {
  const hit = exact.get(s);
  if (hit !== undefined) return hit;
  if (depth > 2 || misses.has(s)) return null;
  for (const { re, to } of patterns) {
    const m = re.exec(s);
    if (!m) continue;
    const g = m.groups ?? {};
    return to.replace(/\{(\d)\}/g, (_, i: string) => {
      const v = g[`g${i}`] ?? "";
      return lookup(v, depth + 1) ?? v;
    });
  }
  if (misses.size > 5000) misses.clear();
  misses.add(s);
  return null;
}

/** Translates one piece of Spanish UI text (unchanged in Spanish or when unknown). */
export function t(s: string, vars?: Record<string, string | number> | (string | number)[]): string {
  let out = lang === "en" ? translate(s) : s;
  if (vars) {
    const v = vars as Record<string, string | number>;
    out = out.replace(/\{(\w+)\}/g, (m, k: string) => (v[k] !== undefined ? String(v[k]) : m));
  }
  return out;
}

function translate(raw: string): string {
  if (!LETTERS.test(raw) || produced.has(raw)) return raw;
  const lead = raw.match(/^\s*/)![0];
  const trail = raw.match(/\s*$/)![0];
  const core = raw.slice(lead.length, raw.length - trail.length).replace(/\s+/g, " ");
  if (!core) return raw;
  const en = lookup(core);
  if (en === null) {
    if (import.meta.env.DEV && /[áéíóúñ¿¡]|\b(de|la|el|las|los|para|con|sin|una?|toca)\b/i.test(core)) {
      console.debug("[i18n] sin traducir:", JSON.stringify(core));
    }
    return raw;
  }
  const out = lead + en + trail;
  if (produced.size > 5000) produced.clear();
  produced.add(out);
  return out;
}

/* ------------------------------------------------------------------ */
/* DOM                                                                 */
/* ------------------------------------------------------------------ */

const ATTRS = ["title", "placeholder", "aria-label", "alt"];
const skip = (el: Element | null) => !!el?.closest('[translate="no"], script, style, textarea, code');

function fixText(node: Text) {
  const v = node.nodeValue;
  if (!v || skip(node.parentElement)) return;
  const next = translate(v);
  if (next !== v) node.nodeValue = next;
}

function fixAttrs(el: Element) {
  for (const a of ATTRS) {
    const v = el.getAttribute(a);
    if (v) {
      const next = translate(v);
      if (next !== v) el.setAttribute(a, next);
    }
  }
}

function fixTree(root: Node) {
  if (root.nodeType === Node.TEXT_NODE) return fixText(root as Text);
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  const el = root as Element;
  if (skip(el)) return;
  fixAttrs(el);
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let n = walker.nextNode();
  while (n) {
    if (n.nodeType === Node.TEXT_NODE) fixText(n as Text);
    else fixAttrs(n as Element);
    n = walker.nextNode();
  }
}

/** Starts translating the page (English only). Call once before rendering. */
export function startI18n() {
  document.documentElement.lang = lang;
  if (lang !== "en") return;

  const nativeConfirm = window.confirm.bind(window);
  const nativePrompt = window.prompt.bind(window);
  const nativeAlert = window.alert.bind(window);
  window.confirm = (m?: string) => nativeConfirm(m === undefined ? m : translate(String(m)));
  window.prompt = (m?: string, d?: string) => nativePrompt(m === undefined ? m : translate(String(m)), d);
  window.alert = (m?: unknown) => nativeAlert(typeof m === "string" ? translate(m) : m);

  const obs = new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === "characterData") fixText(m.target as Text);
      else if (m.type === "attributes") fixAttrs(m.target as Element);
      else m.addedNodes.forEach(fixTree);
    }
  });
  obs.observe(document.documentElement, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ATTRS,
  });
  fixTree(document.body);
}
