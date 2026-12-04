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
  "Appointment Requests": "অ্যাপয়েন্টমেন্টের অনুরোধ",
  Appointments: "অ্যাপয়েন্টমেন্ট",
  Calendar: "ক্যালেন্ডার",
  "Patient Registration": "রোগী নিবন্ধন",
  "OPD Queue & Check-in": "ওপিডি সিরিয়াল ও চেক-ইন",
  "Doctor Schedules": "ডাক্তারের সময়সূচি",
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
  Low: "কম",
  Medium: "মাঝারি",
  High: "বেশি",
  Medicine: "ওষুধ",
  Stock: "স্টক",
  Confirm: "নিশ্চিত করুন",
  Department: "বিভাগ",
  Emergency: "জরুরি",
  "Care network": "কেয়ার নেটওয়ার্ক",
  "My Care Passport": "আমার কেয়ার পাসপোর্ট",
  "My Referrals": "আমার রেফারেল",
  "My CareLoop": "আমার কেয়ারলুপ",
  "Medicine Finder": "ওষুধ খুঁজুন",
  "Privacy & Permissions": "গোপনীয়তা ও অনুমতি",
  "Patient Medical History": "রোগীর চিকিৎসার ইতিহাস",
  "Care Passport Scanner": "কেয়ার পাসপোর্ট স্ক্যানার",
  "Referral Management": "রেফারেল ব্যবস্থাপনা",
  "Specialist Network": "বিশেষজ্ঞ নেটওয়ার্ক",
  "CareLoop": "কেয়ারলুপ",
  "Follow-up Management": "ফলো-আপ ব্যবস্থাপনা",
  "Clinic Network": "ক্লিনিক নেটওয়ার্ক",
  "Referral Analytics": "রেফারেল বিশ্লেষণ",
  "CareLoop Management": "কেয়ারলুপ ব্যবস্থাপনা",
  "Medicine Network": "ওষুধ নেটওয়ার্ক",
  "Healthcare Impact": "স্বাস্থ্যসেবার প্রভাব",
  "Plans & Pricing": "প্ল্যান ও মূল্য",
  "Medicine Inventory": "ওষুধের মজুত",
  "Medicine Availability": "ওষুধ পাওয়ার অবস্থা",
  "Patient Requests": "রোগীর অনুরোধ",
  "Stock Updates": "স্টক হালনাগাদ",
  "Healthcare Impact Dashboard": "স্বাস্থ্যসেবা প্রভাব ড্যাশবোর্ড",
  "One health identity that follows you to any connected clinic. You decide who sees what.": "একটি স্বাস্থ্য পরিচয় যা যেকোনো সংযুক্ত ক্লিনিকে আপনার সঙ্গে যায়। কে কী দেখবে তা আপনি ঠিক করেন।",
  "Passport ID": "পাসপোর্ট আইডি",
  "Blood group": "রক্তের গ্রুপ",
  "Allergies": "অ্যালার্জি",
  "years": "বছর",
  "Emergency information": "জরুরি তথ্য",
  "Current medicines": "বর্তমান ওষুধ",
  "Phone": "ফোন",
  "None recorded": "কিছু নেই",
  "Show emergency card when my QR is scanned": "আমার QR স্ক্যান হলে জরুরি কার্ড দেখাও",
  "My care timeline": "আমার চিকিৎসার সময়রেখা",
  "Prototype": "প্রোটোটাইপ",
  "Sample data and simulated actions. No real patient information is used.": "নমুনা তথ্য ও অনুকরণ করা কাজ। কোনো প্রকৃত রোগীর তথ্য ব্যবহার করা হয়নি।",
  "The QR only carries your passport ID. Details open only for people you allow.": "QR শুধু আপনার পাসপোর্ট আইডি বহন করে। আপনি যাদের অনুমতি দেবেন শুধু তারাই বিস্তারিত দেখবেন।",
  "Nobody sees your records unless you allow it. You can withdraw any permission at any time.": "আপনি অনুমতি না দিলে কেউ আপনার রেকর্ড দেখতে পায় না। যেকোনো সময় অনুমতি তুলে নিতে পারেন।",
  "Waiting for your decision": "আপনার সিদ্ধান্তের অপেক্ষায়",
  "Allow": "অনুমতি দিন",
  "Decline": "প্রত্যাখ্যান",
  "Withdraw": "তুলে নিন",
  "Who can see my record now": "এখন কারা আমার রেকর্ড দেখতে পারে",
  "Access history": "কে দেখেছে তার ইতিহাস",
  "Past requests": "আগের অনুরোধ",
  "Allowed": "অনুমোদিত",
  "Waiting for approval": "অনুমোদনের অপেক্ষায়",
  "Declined": "প্রত্যাখ্যাত",
  "Withdrawn": "তুলে নেওয়া হয়েছে",
  "Expired": "মেয়াদ শেষ",
  "Allow for 7 days": "৭ দিনের জন্য",
  "Allow for 30 days": "৩০ দিনের জন্য",
  "Allow for 90 days": "৯০ দিনের জন্য",
  "Scan a patient's QR code. You only see what the patient has allowed.": "রোগীর QR কোড স্ক্যান করুন। রোগী যা অনুমতি দিয়েছেন শুধু তা-ই দেখবেন।",
  "Simulate scan": "স্ক্যান অনুকরণ করুন",
  "Emergency card": "জরুরি কার্ড",
  "Medical record": "চিকিৎসা রেকর্ড",
  "Ask the patient to approve": "রোগীকে অনুমোদনের অনুরোধ করুন",
  "Nothing scanned yet": "এখনও কিছু স্ক্যান হয়নি",
  "New referral": "নতুন রেফারেল",
  "Sent by my clinic": "আমার ক্লিনিক থেকে পাঠানো",
  "Received by my clinic": "আমার ক্লিনিকে পাওয়া",
  "Accept": "গ্রহণ করুন",
  "Book appointment": "অ্যাপয়েন্টমেন্ট নিন",
  "Record consultation": "পরামর্শ লিখুন",
  "Send summary back & close": "সারসংক্ষেপ ফেরত দিয়ে বন্ধ করুন",
  "Sent": "পাঠানো হয়েছে",
  "Accepted": "গৃহীত",
  "Appointment booked": "অ্যাপয়েন্টমেন্ট হয়েছে",
  "Consultation done": "পরামর্শ সম্পন্ন",
  "Completed": "সম্পন্ন",
  "Urgent": "জরুরি",
  "Routine": "সাধারণ",
  "Shared summary": "শেয়ার করা সারসংক্ষেপ",
  "Reason": "কারণ",
  "Hidden until the patient approves sharing.": "রোগী শেয়ার করতে অনুমতি না দেওয়া পর্যন্ত লুকানো।",
  "Allow sharing for 30 days": "৩০ দিনের জন্য শেয়ার করার অনুমতি দিন",
  "My referrals": "আমার রেফারেল",
  "Connected specialists": "সংযুক্ত বিশেষজ্ঞ",
  "Search clinic or specialist": "ক্লিনিক বা বিশেষজ্ঞ খুঁজুন",
  "All specialties": "সব বিশেষজ্ঞতা",
  "All areas": "সব এলাকা",
  "Specialty": "বিশেষজ্ঞতা",
  "Area": "এলাকা",
  "Refer": "রেফার",
  "Specialist clinic": "বিশেষজ্ঞ ক্লিনিক",
  "Diagnostic centre": "ডায়াগনস্টিক সেন্টার",
  "Community clinic": "কমিউনিটি ক্লিনিক",
  "Make sure no patient disappears after leaving the clinic.": "ক্লিনিক ছাড়ার পর যেন কোনো রোগী হারিয়ে না যায়।",
  "Follow-ups due": "ফলো-আপ বাকি",
  "Overdue": "মেয়াদোত্তীর্ণ",
  "Missed appointments": "মিস হওয়া অ্যাপয়েন্টমেন্ট",
  "Pending referrals": "অপেক্ষমাণ রেফারেল",
  "Upcoming consultations": "আসন্ন পরামর্শ",
  "Completed journeys": "সম্পন্ন যাত্রা",
  "Needs attention": "মনোযোগ দরকার",
  "Pending laboratory reports": "অপেক্ষমাণ ল্যাব রিপোর্ট",
  "Completed care journeys": "সম্পন্ন চিকিৎসা যাত্রা",
  "Schedule a reminder": "রিমাইন্ডার ঠিক করুন",
  "Remind": "মনে করান",
  "Done": "হয়েছে",
  "Missed": "মিস",
  "Your reminders and next steps, so nothing gets missed.": "আপনার রিমাইন্ডার ও পরবর্তী ধাপ, যেন কিছু বাদ না পড়ে।",
  "Due today": "আজ করণীয়",
  "Coming up": "সামনে আসছে",
  "I took it": "আমি খেয়েছি",
  "Decide now": "এখনই সিদ্ধান্ত নিন",
  "Pending lab reports": "অপেক্ষমাণ ল্যাব রিপোর্ট",
  "See which nearby pharmacies reported a medicine, and when they last confirmed it.": "কাছের কোন ফার্মেসি ওষুধটির খবর দিয়েছে এবং কখন নিশ্চিত করেছে তা দেখুন।",
  "Search medicine name": "ওষুধের নাম খুঁজুন",
  "Ask pharmacy": "ফার্মেসিকে জিজ্ঞাসা করুন",
  "Send request": "অনুরোধ পাঠান",
  "My requests": "আমার অনুরোধ",
  "In stock": "মজুত আছে",
  "Low stock": "মজুত কম",
  "Out of stock": "মজুত নেই",
  "Unverified": "যাচাই হয়নি",
  "Last confirmed": "সর্বশেষ নিশ্চিত",
  "last update": "সর্বশেষ হালনাগাদ",
  "call to confirm": "নিশ্চিত হতে ফোন করুন",
  "Stock is reported by each pharmacy and can change at any time. A line is only shown as confirmed when it was updated in the last 24 hours. Always check with the pharmacy. Only your doctor or pharmacist can suggest a different medicine.": "মজুতের তথ্য প্রতিটি ফার্মেসি নিজে জানায় এবং যেকোনো সময় বদলাতে পারে। গত ২৪ ঘণ্টায় হালনাগাদ হলেই কেবল নিশ্চিত দেখানো হয়। সবসময় ফার্মেসিতে জেনে নিন। অন্য ওষুধ শুধু আপনার ডাক্তার বা ফার্মাসিস্ট বলতে পারেন।",
  "Confirm all lines are correct": "সব লাইন ঠিক আছে নিশ্চিত করুন",
  "Reply": "উত্তর দিন",
  "Send reply": "উত্তর পাঠান",
  "Connected pharmacies": "সংযুক্ত ফার্মেসি",
  "Registered patients": "নিবন্ধিত রোগী",
  "Participating clinics": "অংশগ্রহণকারী ক্লিনিক",
  "Completed referrals": "সম্পন্ন রেফারেল",
  "Referral completion rate": "রেফারেল সম্পন্নের হার",
  "Appointment attendance": "অ্যাপয়েন্টমেন্টে উপস্থিতি",
  "Follow-up completion": "ফলো-আপ সম্পন্নের হার",
  "Not measured yet": "এখনও পরিমাপ হয়নি",
  "Illustrative": "উদাহরণমূলক",
  "Average patient waiting time": "রোগীর গড় অপেক্ষার সময়",
  "Duplicate tests avoided": "এড়ানো পুনরাবৃত্ত পরীক্ষা",
  "Geographic summary (Chattogram areas)": "এলাকাভিত্তিক সারসংক্ষেপ (চট্টগ্রাম)",
  "Subscription tiers for clinics and pharmacies. Patients keep free access to their Care Passport.": "ক্লিনিক ও ফার্মেসির জন্য সাবস্ক্রিপশন। রোগীরা বিনামূল্যে কেয়ার পাসপোর্ট ব্যবহার করবেন।",
  "Price: to be validated": "মূল্য: যাচাই করা হবে",
  "Select plan": "প্ল্যান বাছুন",
  "Selected": "নির্বাচিত",
  "Monthly": "মাসিক",
  "Yearly": "বার্ষিক",
  "Large text": "বড় লেখা",
  "Larger text": "বড় লেখা",
  "Speak": "বলুন",
  "Voice input (prototype)": "কণ্ঠস্বর ইনপুট (প্রোটোটাইপ)",
  "Open": "খুলুন",
  "My care journey": "আমার চিকিৎসা যাত্রা",
  "steps": "ধাপ",
  "next": "পরবর্তী",
  "done": "হয়েছে",
  "Registered with Saathi": "সাথীতে নিবন্ধিত",
  "Care Passport issued": "কেয়ার পাসপোর্ট দেওয়া হয়েছে",
  "Visited a clinic": "ক্লিনিকে গিয়েছেন",
  "Doctor reviewed history": "ডাক্তার ইতিহাস দেখেছেন",
  "Referral created": "রেফারেল তৈরি",
  "Specialist chosen": "বিশেষজ্ঞ বাছা হয়েছে",
  "Records shared with approval": "অনুমতিসহ রেকর্ড শেয়ার",
  "Specialist consultation": "বিশেষজ্ঞের পরামর্শ",
  "Reports added to history": "রিপোর্ট ইতিহাসে যুক্ত",
  "Follow-up scheduled": "ফলো-আপ ঠিক হয়েছে",
  "Reminders sent": "রিমাইন্ডার পাঠানো হয়েছে",
  "Journey completed": "যাত্রা সম্পন্ন",
  "Review": "দেখুন",
  "clinic request(s) are waiting for your approval.": "টি ক্লিনিকের অনুরোধ আপনার অনুমোদনের অপেক্ষায়।",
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
