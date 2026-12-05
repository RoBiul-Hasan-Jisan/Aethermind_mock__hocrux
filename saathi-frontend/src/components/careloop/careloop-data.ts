/**
 * Predetermined, illustrative content for the Round 1 judge demo.
 * Everything here is fictional sample data written by the team. Nothing is computed:
 * no extraction, triage or clinical logic runs in this prototype.
 */

export const PATIENT = {
  name: "Rokeya Begum",
  nameBn: "রোকেয়া বেগম",
  age: 58,
  place: "Sitakunda, Chattogram",
  conditions: ["Type 2 diabetes", "Hypertension"],
  clinic: "Example outpatient clinic, Chattogram",
  clinician: "Dr. Farhana Akter",
  coordinator: "Shapla Das (care coordinator)",
  caregiver: "Nasrin, daughter (delegated access, 30 days)",
  phone: "Basic Android phone, prefers Bangla voice",
};

export type PlanItem = { when: string; what: string; channel: string };

export const PLAN: PlanItem[] = [
  {
    when: "Day 3",
    what: "Voice check-in: how are you feeling, any problems with medicines?",
    channel: "Patient app or IVR call",
  },
  { when: "Day 7", what: "Confirm blood-pressure medicine refill", channel: "Check-in question" },
  {
    when: "Day 14",
    what: "Attend eye-screening referral (example eye clinic)",
    channel: "Referral tracker",
  },
  { when: "Month 3", what: "HbA1c lab test and review visit", channel: "Appointment reminder" },
];

/** The patient's message, split into spans so each structured field can point at its evidence. */
export const MESSAGE: { text: string; span?: SpanId }[] = [
  { text: "আসসালামু আলাইকুম আপা। " },
  { text: "গত তিন দিন ধরে সকালে মাথা ঘোরে।", span: "symptom" },
  { text: " " },
  { text: "প্রেশারের ওষুধ দুই দিন খাইনি, ওষুধ শেষ হয়ে গেছে।", span: "medication" },
  { text: " " },
  { text: "চোখের ডাক্তারের কাছে এখনো যাইনি, শহরে যাওয়ার খরচ অনেক।", span: "referral" },
  { text: " " },
  { text: "চিনি মাপার মেশিন বাসায় নেই।", span: "glucose" },
];

export const MESSAGE_EN =
  "Assalamu alaikum, apa. For the last three days I feel dizzy in the mornings. I haven't taken my blood-pressure medicine for two days; it ran out. I haven't gone to the eye doctor yet, travelling to the city costs a lot. I don't have a sugar-testing machine at home.";

export type SpanId = "symptom" | "medication" | "referral" | "glucose";
export type ReviewStatus = "needs-review" | "accepted" | "unresolved" | "unknown";

export type Field = {
  id: SpanId;
  label: string;
  value: string;
  translation: string;
  status: ReviewStatus;
  note: string;
};

export const FIELDS: Field[] = [
  {
    id: "symptom",
    label: "Reported symptom",
    value: "Dizziness, mornings, for 3 days",
    translation: "For the last three days I feel dizzy in the mornings.",
    status: "needs-review",
    note: "Reported by patient. Saathi does not judge urgency; the clinician decides what it means.",
  },
  {
    id: "medication",
    label: "Medication gap",
    value: "BP medicine not taken for 2 days. Reason given: ran out",
    translation: "I haven't taken my blood-pressure medicine for two days; it ran out.",
    status: "needs-review",
    note: "Matches plan item Day 7 (refill). Creates a contact task, not a prescription change.",
  },
  {
    id: "referral",
    label: "Referral status",
    value: "Eye-screening visit not done. Barrier: travel cost",
    translation: "I haven't gone to the eye doctor yet, travelling to the city costs a lot.",
    status: "needs-review",
    note: "Matches plan item Day 14. The coordinator can look at a closer option.",
  },
  {
    id: "glucose",
    label: "Home glucose reading",
    value: "Unknown: no device at home",
    translation: "I don't have a sugar-testing machine at home.",
    status: "unknown",
    note: "Left empty on purpose. Saathi never fills a missing value with a guess.",
  },
];

export type AuditEntry = { time: string; who: string; what: string };

export const AUDIT: AuditEntry[] = [
  {
    time: "5 Dec, 08:12",
    who: "Rokeya (patient)",
    what: "Sent a Bangla voice check-in for plan Day 3",
  },
  {
    time: "5 Dec, 08:12",
    who: "Saathi (proposed AI step)",
    what: "Drafted 4 fields, each linked to its words in the message",
  },
  { time: "5 Dec, 09:40", who: "Shapla Das", what: "Opened the review and checked the evidence" },
];

export type Task = { id: string; title: string; owner: string; due: string; source: SpanId };

export const TASKS: Task[] = [
  {
    id: "T-118",
    title: "Call Rokeya about the medicine refill",
    owner: "Shapla Das",
    due: "Today",
    source: "medication",
  },
  {
    id: "T-119",
    title: "Clinician review of reported dizziness",
    owner: "Dr. Farhana Akter",
    due: "Today",
    source: "symptom",
  },
  {
    id: "T-120",
    title: "Rebook eye screening at a closer example clinic",
    owner: "Shapla Das",
    due: "In 3 days",
    source: "referral",
  },
];

export type ReferralStep = { label: string; detail: string; date: string };

export const REFERRAL: ReferralStep[] = [
  {
    label: "Referral created",
    detail: "Dr. Farhana refers Rokeya for eye screening",
    date: "2 Dec",
  },
  {
    label: "Gap found at check-in",
    detail: "Patient says travel cost stopped the visit",
    date: "5 Dec",
  },
  {
    label: "Coordinator rebooks",
    detail: "Closer example eye clinic, Rokeya agrees",
    date: "6 Dec",
  },
  { label: "Visit attended", detail: "Example eye clinic marks the visit done", date: "12 Dec" },
  { label: "Loop closed", detail: "Summary returns to Dr. Farhana, task closed", date: "12 Dec" },
];

export type Module = {
  id: string;
  name: string;
  kind: "AI" | "Rules" | "Human";
  phase: "P0" | "P1" | "P2";
  does: string;
  why: string;
  tech: string;
  io: string;
  failure: string;
  oversight: string;
  evaluation: string;
  compute: string;
};

export const MODULES: Module[] = [
  {
    id: "input",
    name: "Patient check-in",
    kind: "Rules",
    phase: "P0",
    does: "Collects a text or voice reply to a question from the clinician's plan.",
    why: "Follow-up only works if replying is as easy as a phone call.",
    tech: "Web app form, optional IVR later. Plain software.",
    io: "In: plan question. Out: message text or audio file with consent record.",
    failure: "Patient does not reply. Handled as an overdue contact task, not as an AI problem.",
    oversight: "Coordinator sees every unanswered check-in.",
    evaluation: "Check-in response rate per plan item.",
    compute: "Negligible.",
  },
  {
    id: "asr",
    name: "Bangla speech to text",
    kind: "AI",
    phase: "P1",
    does: "Turns a Bangla voice note into text the patient can correct.",
    why: "Many patients find speaking easier than typing Bangla.",
    tech: "Open Bangla ASR candidates such as Whisper fine-tunes, to be benchmarked first.",
    io: "In: audio. Out: transcript plus a flag when audio quality is poor.",
    failure:
      "Dialect and noise errors. The patient and coordinator can see and fix the transcript.",
    oversight: "Transcript is shown back before anything is extracted.",
    evaluation: "Word error rate on a team-recorded, consented test set.",
    compute: "GPU or hosted API per minute of audio; cost to be measured in the build phase.",
  },
  {
    id: "normalize",
    name: "Language normalisation",
    kind: "Rules",
    phase: "P0",
    does: "Cleans spelling, digits and mixed Bangla-English text before extraction.",
    why: "Banglish and Bangla digits otherwise break later steps.",
    tech: "Deterministic rules and dictionaries.",
    io: "In: raw text. Out: normalised text with character offsets kept.",
    failure: "Offsets drift, breaking evidence links. Covered by unit tests.",
    oversight: "Original text is always kept next to the normalised one.",
    evaluation: "Offset accuracy on test messages.",
    compute: "Negligible.",
  },
  {
    id: "extract",
    name: "Evidence-linked extraction",
    kind: "AI",
    phase: "P0",
    does: "Drafts structured fields (symptom, medication gap, referral status) and points each one at the exact words it came from.",
    why: "Staff can review a 4-field summary in seconds instead of reading every message.",
    tech: "LLM with a fixed JSON schema; every field must cite a span or say unknown.",
    io: "In: normalised text and the plan. Out: fields with span offsets, or unknown.",
    failure: "Unsupported statements. Any field without a valid span is rejected by code.",
    oversight: "Nothing is used until a staff member accepts it.",
    evaluation:
      "Field precision, recall and F1; evidence attribution accuracy; unsupported-statement rate.",
    compute: "One model call per message; latency and cost logged per call.",
  },
  {
    id: "rag",
    name: "Approved-context retrieval",
    kind: "AI",
    phase: "P1",
    does: "Pulls only the clinician's own plan and clinic-approved guidance into context.",
    why: "Keeps the model inside what this clinic has approved.",
    tech: "Retrieval over a small, curated document set.",
    io: "In: patient plan ID. Out: approved passages with document IDs.",
    failure: "Wrong passage retrieved. Shown with its source so reviewers can spot it.",
    oversight: "Clinicians own and approve the document set.",
    evaluation: "Retrieval hit rate on a labelled set of questions.",
    compute: "Small embedding index; low cost.",
  },
  {
    id: "gap",
    name: "Care-gap check",
    kind: "Rules",
    phase: "P0",
    does: "Compares accepted fields with the plan and opens a contact task when something is missed.",
    why: "Deciding that a refill is overdue should be predictable and auditable, so it is plain code.",
    tech: "Deterministic workflow rules, not AI.",
    io: "In: accepted fields and plan. Out: tasks with owner and due date.",
    failure: "Rule gaps. Reviewed with clinic staff during the pilot.",
    oversight: "Rules are readable and changed only by the clinic.",
    evaluation: "Task correctness against coordinator judgement.",
    compute: "Negligible.",
  },
  {
    id: "review",
    name: "Human review",
    kind: "Human",
    phase: "P0",
    does: "A coordinator or clinician accepts, edits or rejects every drafted field.",
    why: "Clinical responsibility stays with people.",
    tech: "Review screen with evidence highlighting and an audit log.",
    io: "In: drafted fields. Out: accepted fields and a signed audit entry.",
    failure: "Rubber-stamping. Measured by edit and rejection rates.",
    oversight: "This is the oversight step.",
    evaluation: "Human review agreement; time to review.",
    compute: "None.",
  },
  {
    id: "tasks",
    name: "Task coordination",
    kind: "Rules",
    phase: "P0",
    does: "Assigns, tracks and closes follow-up and referral tasks.",
    why: "The loop is only closed when someone finishes the task.",
    tech: "Plain workflow software with status history.",
    io: "In: tasks. Out: closed tasks and referral returns.",
    failure: "Tasks pile up. Overdue view and workload chart for the clinic lead.",
    oversight: "Clinic lead sees all open tasks.",
    evaluation: "Task resolution time; unresolved contact tasks.",
    compute: "Negligible.",
  },
  {
    id: "outcomes",
    name: "Outcome log",
    kind: "Rules",
    phase: "P1",
    does: "Records follow-up and referral completion for the clinic and for impact reporting.",
    why: "SDG 3.8 progress must be measured, not claimed.",
    tech: "Event log and simple reports.",
    io: "In: task and review events. Out: completion indicators.",
    failure: "Missing events. Reports show data completeness.",
    oversight: "Clinic decides what is shared outside the clinic.",
    evaluation: "Follow-up completion and referral completion against a pre-pilot baseline.",
    compute: "Negligible.",
  },
];

export type Fact = { figure: string; claim: string; source: string; url: string };

/** Verified external facts (see docs/upgrade/RESEARCH_EVIDENCE.md). Filled only from opened sources. */
export const FACTS: Fact[] = [
  {
    figure: "79.3%",
    claim: "of Bangladesh's health spending is paid out of pocket by households (2023).",
    source: "World Bank WDI / WHO GHED",
    url: "https://data.worldbank.org/indicator/SH.XPD.OOPC.CH.ZS?locations=BD",
  },
  {
    figure: "19.3%",
    claim: "of adults with hypertension have it under control; 44.6% are treated (BDHS 2022).",
    source: "Monower et al., Global Heart, 2026",
    url: "https://reference-global.com/article/10.5334/gh.1575",
  },
  {
    figure: "26%",
    claim:
      "of patients still miss visits in the national hypertension programme, down from 53% (2020 to 2026).",
    source: "Jubayer et al., Global Heart, 2026",
    url: "https://reference-global.com/article/10.5334/gh.1595",
  },
  {
    figure: "59%",
    claim:
      "of patients at two tertiary hospitals were self-referred; 58% did not know a referral system exists.",
    source: "Hasan et al., BMC Health Serv Res, 2024",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11110194/",
  },
];

/** Lets the site guide show a given CareLoop step on the landing page. */
export const CARELOOP_STEP_EVENT = "saathi:careloop-step";
