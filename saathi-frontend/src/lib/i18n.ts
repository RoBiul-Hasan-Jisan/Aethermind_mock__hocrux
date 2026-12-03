/**
 * Minimal English / Bangla switch (no extra dependency).
 * - Language is stored in localStorage and shared by every component.
 * - `t("English text")` returns the Bangla text when a translation exists,
 *   otherwise the English text, so untranslated screens never break.
 */
import { useSyncExternalStore } from "react";

export type Lang = "en" | "bn";
const KEY = "saathi.lang.v1";
const isBrowser = typeof window !== "undefined";

let lang: Lang = "en";
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (!isBrowser || loaded) return;
  loaded = true;
  try {
    const v = localStorage.getItem(KEY);
    if (v === "bn" || v === "en") lang = v;
    document.documentElement.lang = lang; // keep <html lang> in step after a reload
  } catch {
    /* storage blocked: stay in English */
  }
}

export function setLang(next: Lang) {
  lang = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    /* ignore */
  }
  if (isBrowser) document.documentElement.lang = next;
  listeners.forEach((l) => l());
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};

/** Current language outside React (for plain helpers such as date formatting). */
export function getLang(): Lang {
  load();
  return lang;
}

export function useLang(): Lang {
  load();
  return useSyncExternalStore(subscribe, () => lang, () => "en" as Lang);
}

/** English -> Bangla. Add new strings here; missing keys fall back to English. */
const BN: Record<string, string> = {
  // navigation
  Dashboard: "ড্যাশবোর্ড",
  "Find Doctors": "ডাক্তার খুঁজুন",
  "My Appointments": "আমার অ্যাপয়েন্টমেন্ট",
  Prescriptions: "প্রেসক্রিপশন",
  "Lab Reports": "ল্যাব রিপোর্ট",
  "Medical History": "চিকিৎসার ইতিহাস",
  Bills: "বিল",
  Notifications: "নোটিফিকেশন",
  Profile: "প্রোফাইল",
  "AI Symptom Check": "এআই উপসর্গ পরীক্ষা",
  "Appointment Requests": "অ্যাপয়েন্টমেন্টের অনুরোধ",
  Appointments: "অ্যাপয়েন্টমেন্ট",
  Calendar: "ক্যালেন্ডার",
  "Patient Registration": "রোগী নিবন্ধন",
  "OPD Queue & Check-in": "ওপিডি সিরিয়াল ও চেক-ইন",
  "Doctor Schedules": "ডাক্তারের সময়সূচি",
  "No-show Risk": "অনুপস্থিতির ঝুঁকি",
  Laboratory: "ল্যাবরেটরি",
  Pharmacy: "ফার্মেসি",
  Billing: "বিলিং",
  Reports: "রিপোর্ট",
  "Waiting Queue": "অপেক্ষমাণ সিরিয়াল",
  "Patient Records": "রোগীর রেকর্ড",
  "Lab Orders": "ল্যাব অর্ডার",
  "Follow-ups": "ফলো-আপ",
  "My Profile": "আমার প্রোফাইল",
  "My Statistics": "আমার পরিসংখ্যান",
  "AI Digitiser": "এআই ডিজিটাইজার",
  "Stock Forecast": "স্টক পূর্বাভাস",
  // login
  Welcome: "স্বাগতম",
  "Staff & demo shortcuts": "স্টাফ ও ডেমো শর্টকাট",
  "Enter as": "প্রবেশ করুন:",
  // roles
  Admin: "অ্যাডমিন",
  Receptionist: "রিসেপশনিস্ট",
  Doctor: "ডাক্তার",
  Patient: "রোগী",
  "Lab Technician": "ল্যাব টেকনিশিয়ান",
  Pharmacist: "ফার্মাসিস্ট",
  // shell
  "Reset demo": "ডেমো রিসেট",
  "Sign out": "সাইন আউট",
  "Demo data reset": "ডেমো ডেটা রিসেট হয়েছে",
  "Loading…": "লোড হচ্ছে…",
  // AI common
  "Simulated AI": "সিমুলেটেড এআই",
  "Static mockup": "স্ট্যাটিক মকআপ",
  "Sample output only. Real AI is not connected yet. A doctor or staff member will always confirm before anything enters the record.": "শুধু নমুনা ফলাফল। আসল এআই এখনো যুক্ত নেই। রেকর্ডে কিছু যাওয়ার আগে ডাক্তার বা স্টাফ সবসময় নিশ্চিত করবেন।",
  "AI only suggests. A doctor or staff member always confirms before anything enters the record.":
    "এআই শুধু পরামর্শ দেয়। রেকর্ডে কিছু যুক্ত হওয়ার আগে ডাক্তার বা স্টাফ সবসময় নিশ্চিত করবেন।",
  "This is not a diagnosis.": "এটি কোনো রোগ নির্ণয় নয়।",
  // triage
  "AI symptom check": "এআই উপসর্গ পরীক্ষা",
  "Describe how you feel in Bangla or English. We suggest a department, a doctor and how urgent it is.":
    "আপনার সমস্যা বাংলা বা ইংরেজিতে লিখুন। আমরা বিভাগ, ডাক্তার ও জরুরি অবস্থা সম্পর্কে পরামর্শ দেব।",
  "Your symptoms": "আপনার উপসর্গ",
  "e.g. fever and cough for 3 days": "যেমন: ৩ দিন ধরে জ্বর ও কাশি",
  "Check symptoms": "উপসর্গ দেখুন",
  Suggested: "প্রস্তাবিত",
  Department: "বিভাগ",
  Urgency: "জরুরি অবস্থা",
  Routine: "সাধারণ",
  "See a doctor soon": "শীঘ্রই ডাক্তার দেখান",
  Emergency: "জরুরি",
  "Suggested doctors": "প্রস্তাবিত ডাক্তার",
  "Book this doctor": "এই ডাক্তারকে বুক করুন",
  "Try an example": "উদাহরণ দেখুন",
  "No doctor available in this department.": "এই বিভাগে কোনো ডাক্তার পাওয়া যায়নি।",
  "Go to the nearest emergency department or call 999 now.":
    "এখনই নিকটস্থ জরুরি বিভাগে যান বা ৯৯৯ নম্বরে কল করুন।",
  // digitiser
  "AI digitiser": "এআই ডিজিটাইজার",
  "Prescription": "প্রেসক্রিপশন",
  "Lab report": "ল্যাব রিপোর্ট",
  "Scan sample image": "নমুনা ছবি স্ক্যান করুন",
  "Extracted fields": "বের করা তথ্য",
  Confirm: "নিশ্চিত করুন",
  // no-show
  "No-show risk": "অনুপস্থিতির ঝুঁকি",
  Low: "কম",
  Medium: "মাঝারি",
  High: "বেশি",
  // forecast
  "Medicine stock forecast": "ওষুধের স্টক পূর্বাভাস",
  "Days left": "বাকি দিন",
  "Suggested restock": "প্রস্তাবিত রিস্টক",
  Medicine: "ওষুধ",
  Stock: "স্টক",
  // calendar
  Today: "আজ",
  Month: "মাস",
  Week: "সপ্তাহ",
  "All doctors": "সব ডাক্তার",
  "Book for patient": "রোগীর জন্য বুকিং",
  "Every booking across the hospital.": "হাসপাতালের সব বুকিং।",
  "Month and week view of all bookings.": "সব বুকিংয়ের মাস ও সপ্তাহ ভিউ।",
  "No appointments on this day.": "এই দিনে কোনো অ্যাপয়েন্টমেন্ট নেই।",
  Sun: "রবি", Mon: "সোম", Tue: "মঙ্গল", Wed: "বুধ", Thu: "বৃহস্পতি", Fri: "শুক্র", Sat: "শনি",
  January: "জানুয়ারি", February: "ফেব্রুয়ারি", March: "মার্চ", April: "এপ্রিল", May: "মে", June: "জুন",
  July: "জুলাই", August: "আগস্ট", September: "সেপ্টেম্বর", October: "অক্টোবর", November: "নভেম্বর", December: "ডিসেম্বর",
  Jan: "জানু", Feb: "ফেব্রু", Mar: "মার্চ", Apr: "এপ্রিল", Jun: "জুন", Jul: "জুলাই", Aug: "আগস্ট",
  Sep: "সেপ্টে", Oct: "অক্টো", Nov: "নভে", Dec: "ডিসে",
};

export function translate(l: Lang, s: string): string {
  return l === "bn" ? (BN[s] ?? s) : s;
}

/** React hook: `const t = useT(); t("Dashboard")`. Re-renders on language change. */
export function useT() {
  const l = useLang();
  return (s: string) => translate(l, s);
}
