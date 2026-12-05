import { useEffect } from "react";
import { lookupBn, useLang } from "@/lib/i18n";
import { NAMES_BN } from "@/lib/i18n-extra";
import { afterHydration, hydrated, toBnDigits, toEnDigits } from "@/lib/bn-digits";

/**
 * Bangla mode: translates every piece of text that is on screen, even where a component
 * forgot to call t(). It looks each rendered text node (and placeholder / title / aria-label /
 * alt attribute) up in the Bangla dictionary, including names of doctors, patients and clinics.
 * English mode puts the original text back. Text that has no translation is left as it is.
 * Add data-no-bn to any element that must stay in English.
 */
const SKIP = new Set(["SCRIPT", "STYLE", "TEXTAREA", "INPUT", "CODE", "PRE", "NOSCRIPT"]);
const ATTRS = ["placeholder", "title", "aria-label", "alt"] as const;

const nameKeys = Object.keys(NAMES_BN).sort((a, b) => b.length - a.length);
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const NAME_RE = new RegExp(nameKeys.map(escapeRe).join("|"), "g");

const S = (x: string | undefined) => core((x ?? "").trim(), 1) ?? (x ?? "").trim();

/** Sentences that are built at run time (names, numbers and dates inside a fixed frame). */
const PATTERNS: [RegExp, (m: RegExpMatchArray) => string][] = [
  [/^(\d+)d ago$/, (m) => `${m[1]} দিন আগে`],
  [/^(\d+) days? ago$/, (m) => `${m[1]} দিন আগে`],
  [/^(\d+)h ago$/, (m) => `${m[1]} ঘণ্টা আগে`],
  [/^(\d+) hours? ago$/, (m) => `${m[1]} ঘণ্টা আগে`],
  [/^(\d+) min(?:s|utes)? ago$/, (m) => `${m[1]} মিনিট আগে`],
  [/^(\d+) days?$/, (m) => `${m[1]} দিন`],
  [/^(\d+) patients?$/, (m) => `${m[1]} জন রোগী`],
  [/^(\d+) serials?$/, (m) => `${m[1]}টি সিরিয়াল`],
  [/^Serial (\d+)\.?$/, (m) => `সিরিয়াল ${m[1]}`],
  [/^BDT (\d[\d,]*)$/, (m) => `${m[1]} টাকা`],
  [/^(\d+) \/ (\d+) serials left$/, (m) => `${m[1]} / ${m[2]} সিরিয়াল বাকি`],
  [/^(\d+) appointments?$/, (m) => `${m[1]}টি অ্যাপয়েন্টমেন্ট`],
  [/^(\d+) appointment\(s\)$/, (m) => `${m[1]}টি অ্যাপয়েন্টমেন্ট`],
  [/^(.+): (\d+) appointments$/, (m) => `${m[1]}: ${m[2]}টি অ্যাপয়েন্টমেন্ট`],
  [/^(\d+) new in 30 days$/, (m) => `গত ৩০ দিনে ${m[1]} জন নতুন`],
  [/^(\d+) medicine\(s\) · (.+)$/, (m) => `${m[1]}টি ওষুধ · ${S(m[2])}`],
  [/^(\d+) reminder\(s\) sent$/, (m) => `${m[1]}টি রিমাইন্ডার পাঠানো হয়েছে`],
  [/^(\d+) in stock · (.+) each$/, (m) => `স্টকে ${m[1]}টি · প্রতিটি ${m[2]}`],
  [/^(.+) \(in consultation\)$/, (m) => `${S(m[1])} (পরামর্শে আছেন)`],
  [/^(.+) \(by (.+)\)$/, (m) => `${S(m[1])} (${S(m[2])} দ্বারা)`],
  [/^(.+) wants (.+) \((.+)\)$/, (m) => `${S(m[1])} ${m[2]} তারিখ চান (${m[3]})`],
  [/^(.+) referral$/, (m) => `${S(m[1])} রেফারেল`],
  [/^(.+) appointment$/, (m) => `${S(m[1])} অ্যাপয়েন্টমেন্ট`],
  [/^(.+) follow-up$/, (m) => `${S(m[1])} ফলো-আপ`],
  [/^(.+) restocked$/, (m) => `${S(m[1])} পুনঃস্টক হয়েছে`],
  [/^(.+) is required$/, (m) => `${S(m[1])} আবশ্যক`],
  [
    /^(.+) (created|updated)$/,
    (m) => `${S(m[1])} ${m[2] === "created" ? "তৈরি হয়েছে" : "আপডেট হয়েছে"}`,
  ],
  [/^(.+) is not in the pharmacy catalogue\.$/, (m) => `${S(m[1])} ফার্মেসি ক্যাটালগে নেই।`],
  [/^(.+) on (.+) was cancelled\.$/, (m) => `${m[2]} তারিখের ${m[1]} বাতিল করা হয়েছে।`],
  [/^(\d[\d,]*) BDT received for (.+)\.$/, (m) => `${m[2]}-এর জন্য ${m[1]} টাকা পাওয়া গেছে।`],
  [/^(.+): (\d[\d,]*) BDT on (.+)\.$/, (m) => `${m[3]}-এ ${S(m[1])}: ${m[2]} টাকা।`],
  [/^(\d[\d,]*) via (.+)$/, (m) => `${m[1]} (${S(m[2])} মাধ্যমে)`],
  [
    /^(.+) asked to see part of your record \((.+)\)\. Open Privacy & Permissions to decide\.$/,
    (m) =>
      `${S(m[1])} আপনার রেকর্ডের একটি অংশ দেখতে চেয়েছে (${S(m[2])})। সিদ্ধান্ত নিতে গোপনীয়তা ও অনুমতি খুলুন।`,
  ],
  [
    /^(.+) accepted your referral\. They will book your appointment\.$/,
    (m) => `${S(m[1])} আপনার রেফারেল গ্রহণ করেছে। তারা আপনার অ্যাপয়েন্টমেন্ট বুক করবে।`,
  ],
  [
    /^(.+) added a note to your Care Passport\.$/,
    (m) => `${S(m[1])} আপনার কেয়ার পাসপোর্টে একটি নোট যোগ করেছে।`,
  ],
  [
    /^(.+) could not take this referral: (.+)$/,
    (m) => `${S(m[1])} এই রেফারেল নিতে পারেনি: ${S(m[2])}`,
  ],
  [
    /^(.+) referred you to (.+) \((.+)\)\.$/,
    (m) => `${S(m[1])} আপনাকে ${S(m[2])}-এ রেফার করেছেন (${S(m[3])})।`,
  ],
  [
    /^(.+) (approved|declined) access for (.+)\.$/,
    (m) => `${S(m[1])} ${S(m[3])}-কে অ্যাক্সেসের অনুমতি ${m[2] === "approved" ? "দিয়েছেন" : "দেননি"}।`,
  ],
  [/^(.+) was referred to (.+)\.$/, (m) => `${S(m[1])}-কে ${S(m[2])}-এ রেফার করা হয়েছে।`],
  [/^(.+): consultation done\.$/, (m) => `${S(m[1])}: পরামর্শ সম্পন্ন।`],
  [
    /^(.+) is no longer taking appointments\. Please request a reschedule or book another doctor\.$/,
    (m) =>
      `${S(m[1])} আর অ্যাপয়েন্টমেন্ট নিচ্ছেন না। অনুগ্রহ করে পুনঃনির্ধারণের অনুরোধ করুন বা অন্য ডাক্তার বাছাই করুন।`,
  ],
  [
    /^(.+): (\d+) patient\(s\) with upcoming bookings were notified\.$/,
    (m) => `${S(m[1])}: আসন্ন বুকিংয়ের ${m[2]} জন রোগীকে জানানো হয়েছে।`,
  ],
  [
    /^(.+): (\d+) patient\(s\) notified, (\d+) appointment\(s\) need rescheduling\.$/,
    (m) => `${S(m[1])}: ${m[2]} জন রোগীকে জানানো হয়েছে, ${m[3]}টি অ্যাপয়েন্টমেন্ট পুনঃনির্ধারণ দরকার।`,
  ],
  [/^(.+) does not visit on that day\.$/, (m) => `${S(m[1])} ওই দিন ভিজিট করেন না।`],
  [
    /^(.+) · (.+): your new serial is (\d+) at (.+)\.$/,
    (m) => `${S(m[1])} · ${m[2]}: আপনার নতুন সিরিয়াল ${m[3]}, সময় ${m[4]}।`,
  ],
  [
    /^(.+) at (.+)\. Please check in at reception when you arrive\.$/,
    (m) => `${S(m[1])}, সময় ${m[2]}। পৌঁছে রিসেপশনে চেক-ইন করুন।`,
  ],
  [
    /^Your follow-up with (.+) is due (today|tomorrow|in 2 days) \((.+)\)\. Book a serial from Find Doctors\.$/,
    (m) =>
      `${S(m[1])}-এর সাথে আপনার ফলো-আপ ${m[2] === "today" ? "আজ" : m[2] === "tomorrow" ? "আগামীকাল" : "২ দিনের মধ্যে"} (${m[3]})। ডাক্তার খুঁজুন থেকে সিরিয়াল বুক করুন।`,
  ],
  [
    /^(.+) is (.+)\. Call them from the Waiting Queue first\.$/,
    (m) => `${S(m[1])} ${S(m[2])} অবস্থায় আছেন। আগে অপেক্ষার সারি থেকে ডাকুন।`,
  ],
  [/^(.+): now at (.+)$/, (m) => `${m[1]}: এখন ${m[2]}-এ`],
  [/^(.+): pending confirmation$/, (m) => `${m[1]}: নিশ্চিতকরণের অপেক্ষায়`],
  [
    /^(.+): (the doctor no longer visits that day|your serial is no longer available) — please request a reschedule$/,
    (m) =>
      `${m[1]}: ${m[2] === "your serial is no longer available" ? "আপনার সিরিয়াল আর খালি নেই" : "ডাক্তার ওই দিন আর ভিজিট করেন না"} — অনুগ্রহ করে পুনঃনির্ধারণের অনুরোধ করুন`,
  ],
  [/^(.+) · what needs attention right now\.$/, (m) => `${m[1]} · এখন কী কী নজর দিতে হবে।`],
  [/^(.+)'s visiting schedule is now (.+)$/, (m) => `${S(m[1])}-এর ভিজিটের সময়সূচি এখন ${m[2]}`],
];

const MISC: Record<string, string> = {
  urgent: "জরুরি",
  routine: "নিয়মিত",
  "what needs attention right now.": "এখন কী কী নজর দিতে হবে।",
};

const timeWord = (h: number, ap: string) =>
  ap === "AM"
    ? h === 12
      ? "রাত"
      : h < 6
        ? "ভোর"
        : "সকাল"
    : h === 12 || h < 3
      ? "দুপুর"
      : h < 6
        ? "বিকাল"
        : h < 8
          ? "সন্ধ্যা"
          : "রাত";
const TIME_RE = /(\d{1,2}):(\d{2}) ?(AM|PM)\b/g;

/** Replaces names (doctors, patients, clinics) and clock times inside any text. */
function inline(key: string): string | null {
  let out = key;
  NAME_RE.lastIndex = 0;
  out = out.replace(NAME_RE, (n) => NAMES_BN[n] ?? n);
  out = out.replace(TIME_RE, (_, h, m, ap) => `${timeWord(Number(h), ap)} ${h}:${m}`);
  return out === key ? null : out;
}

function core(key: string, depth = 0): string | null {
  const hit =
    lookupBn(key) ??
    MISC[key] ??
    lookupBn(key.charAt(0).toUpperCase() + key.slice(1).replace(/-/g, " "));
  if (hit !== undefined) return hit;
  for (const [re, fn] of PATTERNS) {
    const m = key.match(re);
    if (m) return fn(m);
  }
  if (depth < 3) {
    // "Consultation — Dr. X", "Dr. X · Sat, 5 Dec", "Cardiology · Port City" ...
    const parts = key.split(/( — | · | \| | – )/);
    if (parts.length > 1) {
      let changed = false;
      const out = parts.map((p, i) => {
        if (i % 2 === 1) return p;
        const tr = core(p.trim(), depth + 1);
        if (tr !== null) changed = true;
        return tr ?? p;
      });
      if (changed) return out.join("");
    }
  }
  return inline(key);
}

export function translateText(raw: string): string {
  if (!/[A-Za-z]/.test(raw)) return raw;
  const lead = raw.match(/^\s*/)![0];
  const trail = raw.match(/\s*$/)![0];
  const key = toEnDigits(raw.trim().replace(/\s+/g, " "));
  const tr = core(key);
  return tr === null ? raw : lead + toBnDigits(tr) + trail;
}

type Rec = { src: string; out: string };
const textRec = new WeakMap<Text, Rec>();
const attrRec = new WeakMap<Element, Record<string, Rec>>();
const same = (a: string, b: string) => toEnDigits(a) === toEnDigits(b);

function skipEl(el: Element | null, forAttrs = false) {
  if (!el || el.closest("[data-no-bn]")) return true;
  // inputs/textareas keep what the user typed, but their placeholder is still translated
  return forAttrs ? el.tagName === "SCRIPT" || el.tagName === "STYLE" : SKIP.has(el.tagName);
}

function doText(n: Text, bn: boolean) {
  if (skipEl(n.parentElement)) return;
  const cur = n.nodeValue ?? "";
  const rec = textRec.get(n);
  if (!bn) {
    if (rec && same(cur, rec.out)) n.nodeValue = rec.src;
    textRec.delete(n);
    return;
  }
  const src = rec && same(cur, rec.out) ? rec.src : cur;
  const out = translateText(src);
  if (out === src) {
    textRec.delete(n);
    return;
  }
  textRec.set(n, { src, out });
  if (cur !== out) n.nodeValue = out;
}

function doAttrs(el: Element, bn: boolean) {
  if (skipEl(el, true)) return;
  for (const a of ATTRS) {
    const cur = el.getAttribute(a);
    if (cur == null) continue;
    const recs = attrRec.get(el) ?? {};
    const rec = recs[a];
    if (!bn) {
      if (rec && same(cur, rec.out)) el.setAttribute(a, rec.src);
      delete recs[a];
      continue;
    }
    const src = rec && same(cur, rec.out) ? rec.src : cur;
    const out = translateText(src);
    if (out === src) {
      delete recs[a];
      continue;
    }
    recs[a] = { src, out };
    attrRec.set(el, recs);
    if (cur !== out) el.setAttribute(a, out);
  }
}

/**
 * `safe` skips subtrees React has not hydrated yet (lazy route chunks). Rewriting their text
 * before hydration would make React's server/client text check fail.
 */
function walk(root: Node, bn: boolean, safe = false) {
  // In safe mode only text and attributes React has committed are rewritten; elements it
  // has not claimed yet are still walked so their committed descendants are reached.
  const ok = (n: Node) => {
    if (!safe) return true;
    const el = n.nodeType === Node.TEXT_NODE ? n.parentElement : (n as Element);
    return !!el && hydrated(el);
  };
  if (root.nodeType === Node.TEXT_NODE) return ok(root) ? doText(root as Text, bn) : undefined;
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  const el = root as Element;
  if (ok(el)) doAttrs(el, bn);
  const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  for (let n = tw.nextNode(); n; n = tw.nextNode()) {
    if (!ok(n)) continue;
    if (n.nodeType === Node.TEXT_NODE) doText(n as Text, bn);
    else doAttrs(n as Element, bn);
  }
}

export function BanglaText() {
  const lang = useLang();

  useEffect(() => {
    const bn = lang === "bn";
    walk(document.body, bn, bn);
    if (!bn) return;
    const timers = afterHydration(() => walk(document.body, true, true));
    const obs = new MutationObserver((records) => {
      for (const r of records) {
        if (r.type === "characterData" || r.type === "attributes") walk(r.target, true, true);
        else r.addedNodes.forEach((n) => walk(n, true, true));
      }
      obs.takeRecords(); // ignore the changes we just made
    });
    obs.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...ATTRS],
    });
    return () => {
      timers();
      obs.disconnect();
    };
  }, [lang]);

  return null;
}
