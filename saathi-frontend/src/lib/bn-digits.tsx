import { useEffect, useRef } from "react";
import { useLang } from "@/lib/i18n";

/**
 * Bangla mode: shows every number on screen in Bangla digits (০১২৩৪৫৬৭৮৯) -
 * dates, counts, times, prices, phone numbers, charts, toasts. English mode shows 0-9.
 * Works on the rendered text only, so data, inputs, CSV and printouts are untouched.
 * Add data-no-bn to any element whose digits must stay as they are.
 */
const BN = "০১২৩৪৫৬৭৮৯";
/** Digits glued to Latin letters are codes (P0, HbA1c), so they keep 0-9. */
export const toBnDigits = (s: string) =>
  s.replace(/[A-Za-z]*[0-9]+/g, (m) =>
    /^[A-Za-z]/.test(m) ? m : m.replace(/[0-9]/g, (d) => BN[Number(d)]!),
  );
export const toEnDigits = (s: string) => s.replace(/[০-৯]/g, (d) => String(BN.indexOf(d)));

type Fiber = {
  return: Fiber | null;
  alternate: Fiber | null;
  tag: number;
  stateNode: { current?: Fiber } | null;
};
const committed = new WeakSet<Element>();

/**
 * True once React has committed this server-rendered element. A fiber key alone is not
 * enough: React 19 can start hydrating a subtree, throw that pass away and retry it, and
 * the retry compares text again. Only a fiber chain that ends at the root's current tree
 * is final.
 */
export function hydrated(el: Element) {
  if (committed.has(el)) return true;
  let f: Fiber | null = null;
  for (const k in el) {
    if (k.startsWith("__reactFiber$")) {
      f = (el as unknown as Record<string, Fiber>)[k] ?? null;
      break;
    }
  }
  if (!f) return false;
  let top = f;
  while (top.return) top = top.return;
  const current = top.tag === 3 ? top.stateNode?.current : undefined;
  // A fiber from a pass that was thrown away has no alternate and hangs off the
  // work-in-progress root. A committed fiber reaches the current root, or is the
  // previous copy (it has an alternate) hanging off the other root.
  const ok = !!current && (current === top || (f.alternate !== null && current === top.alternate));
  if (ok) committed.add(el);
  return ok;
}

/**
 * Re-runs `fn` a few times while route chunks finish hydrating. Idle callbacks only fire
 * once React has no work queued. Returns a cancel function.
 */
export function afterHydration(fn: () => void) {
  const ids: number[] = [];
  const idle = (cb: () => void) =>
    typeof window.requestIdleCallback === "function"
      ? window.requestIdleCallback(cb, { timeout: 3000 })
      : setTimeout(cb, 400);
  for (const ms of [60, 300, 900, 2000, 4000, 8000])
    ids.push(window.setTimeout(() => idle(fn), ms));
  return () => ids.forEach((id) => window.clearTimeout(id));
}

const SKIP = new Set(["SCRIPT", "STYLE", "TEXTAREA", "INPUT", "CODE", "PRE"]);

function convertText(n: Text, bn: boolean) {
  const el = n.parentElement;
  if (!el || SKIP.has(el.tagName) || el.closest("[data-no-bn]")) return;
  // Never touch text React has not committed yet; it would fail the hydration check.
  if (bn && !hydrated(el)) return;
  const v = n.nodeValue ?? "";
  const next = bn ? toBnDigits(v) : toEnDigits(v);
  if (next !== v) n.nodeValue = next;
}

function convertTree(root: Node, bn: boolean) {
  if (root.nodeType === Node.TEXT_NODE) return convertText(root as Text, bn);
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) convertText(n as Text, bn);
}

export function BanglaDigits() {
  const lang = useLang();
  const wasBn = useRef(false);

  useEffect(() => {
    const bn = lang === "bn";
    if (!bn && !wasBn.current) return; // English from the start: leave the page alone
    wasBn.current = bn;
    convertTree(document.body, bn);
    if (!bn) return;
    const cancel = afterHydration(() => convertTree(document.body, true));
    const obs = new MutationObserver((records) => {
      for (const r of records) {
        if (r.type === "characterData") convertTree(r.target, true);
        else r.addedNodes.forEach((n) => convertTree(n, true));
      }
      obs.takeRecords(); // ignore the changes we just made
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => {
      cancel();
      obs.disconnect();
    };
  }, [lang]);

  return null;
}
