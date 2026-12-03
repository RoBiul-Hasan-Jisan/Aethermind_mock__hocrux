import { useEffect, useRef } from "react";
import { useLang } from "@/lib/i18n";

/**
 * Bangla mode: shows every number on screen in Bangla digits (০১২৩৪৫৬৭৮৯) -
 * dates, counts, times, prices, phone numbers, charts, toasts. English mode shows 0-9.
 * Works on the rendered text only, so data, inputs, CSV and printouts are untouched.
 * Add data-no-bn to any element whose digits must stay as they are.
 */
const BN = "০১২৩৪৫৬৭৮৯";
export const toBnDigits = (s: string) => s.replace(/[0-9]/g, (d) => BN[Number(d)]!);
export const toEnDigits = (s: string) => s.replace(/[০-৯]/g, (d) => String(BN.indexOf(d)));

const SKIP = new Set(["SCRIPT", "STYLE", "TEXTAREA", "INPUT", "CODE", "PRE"]);

function convertText(n: Text, bn: boolean) {
  const el = n.parentElement;
  if (!el || SKIP.has(el.tagName) || el.closest("[data-no-bn]")) return;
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
    const obs = new MutationObserver((records) => {
      for (const r of records) {
        if (r.type === "characterData") convertTree(r.target, true);
        else r.addedNodes.forEach((n) => convertTree(n, true));
      }
      obs.takeRecords(); // ignore the changes we just made
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => obs.disconnect();
  }, [lang]);

  return null;
}
