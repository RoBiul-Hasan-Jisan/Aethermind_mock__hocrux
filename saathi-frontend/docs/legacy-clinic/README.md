# Saathi Clinic AI

**Saathi Healthcare Dashboard**  
*Care that understands you.*

Saathi is a clinic management dashboard for Bangladeshi clinics. It brings appointments, patients, doctors, services, clinic hours, patient conversations and analytics into one calm, responsive screen, and is designed around an AI receptionist (**Saathi Assistant**) that will one day answer patients on WhatsApp.

> **Current status: interactive demo.** Everything on screen is sample data (Dhaka clinic, Bangladeshi names, BDT fees, Bangladeshi phone numbers). No database, login, WhatsApp or AI service is connected yet.

---

## What the software does

| Area | What you can do today |
| --- | --- |
| **Overview** | See today's appointments, key numbers, recent activity and the assistant's connection status at a glance. |
| **Appointments** | Search, filter and sort appointments; create, reschedule, confirm, cancel, mark completed or no-show; view full details; export the list to CSV. |
| **Patients** | Search patient records, add or edit patients, and see each patient's visit history. |
| **Doctors** | Add or edit doctors, their specialization, working days (Saturday–Thursday by default), working hours and slot length; switch a doctor active/inactive. |
| **Services** | Manage consultations and treatments with duration, fee (৳ BDT), and which doctors provide them; switch services active/inactive. |
| **Availability** | Set the clinic's weekly sessions, slot length and maximum bookings per slot; block holiday or leave dates (clinic-wide or per doctor); preview the slots patients could book. |
| **Conversations** | Read sample WhatsApp-style conversations between patients and Saathi Assistant (read-only), including booking confirmations and "needs attention" hand-offs. |
| **Analytics** | Charts and metrics for appointment trends, booking sources (WhatsApp vs admin), services, doctor performance and new vs returning patients. |
| **Settings** | Edit clinic profile, assistant greeting and languages (Bangla, English and more), notification preferences, human hand-off keyword and admin details. |
| **Help & Support** | FAQs, support contact, and a button to **reset the demo workspace** to its original sample data. |

Scheduling rules are enforced for real, in tested pure functions (`src/lib/scheduling.ts`):

- Slots only come from the clinic's weekly sessions **and** the doctor's own working days and hours.
- Blocked dates remove slots.
- A doctor's slot cannot be double-booked (cancelled bookings free the slot).
- The sample clinic is closed on **Fridays** (the weekly holiday in Bangladesh).

## What the software does NOT do (yet)

- **No real data storage.** Edits live only in the browser's memory and disappear when you reload the page. Nothing is shared between users.
- **No real sign-in.** The login screen is informational; Google sign-in is disabled and there are no user roles.
- **No WhatsApp.** Conversations are read-only samples; you cannot send or receive real messages.
- **No working AI assistant.** Saathi Assistant replies shown in the demo illustrate the intended behaviour only. Gemini and n8n are not called.
- **No notifications.** SMS, WhatsApp and email reminder toggles are saved as settings but nothing is sent.
- **No payments or billing.** Service fees are displayed only; there is no invoicing or online payment.
- **No medical records.** It does not store prescriptions, diagnoses, lab results or clinical notes.
- **Not for real patient data.** Do not enter real patient information; it is not stored securely or compliantly.

Integrations are intentionally inactive and are labelled **Not connected** in the interface.

---

## Requirements

- Node.js 22 or newer
- npm

## Run locally

```sh
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

## Quality checks

```sh
npm test
npm run lint
npm run build
```

## Application architecture

- React, TypeScript, TanStack Start, and file-based TanStack Router routes
- Tailwind CSS v4
- Demo records and behaviour in `src/services/demo` (`seed.ts` builds the Bangladeshi sample data, `store.ts` holds the in-memory state)
- Pure scheduling logic and tests in `src/lib/scheduling.ts`
- Currency is shown in Bangladeshi Taka (৳) via `formatBDT` in `src/lib/format.ts`

## Roadmap

Supabase (database and authentication), n8n with WhatsApp, and Gemini can be added later through secure backend workflows. API keys, service-role keys and webhook secrets must never be placed in frontend code. See `ARCHITECTURE.md`, `PRD.md` and `roadmap.md` for details.
