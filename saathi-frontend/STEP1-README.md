# Saathi Hospital Demo — Step 2 (Appointments) — includes Step 1

Copy these files over your project (same paths). Then:

    npm install   # only if you haven't yet
    npm run dev   # regenerates routeTree.gen.ts automatically

Open /login and choose a role. Use the top-bar switchers to change role or user (doctor/patient/receptionist).

New files
- src/types/hospital.ts
- src/services/hospital/seed.ts, store.ts
- src/lib/hospital-nav.ts
- src/components/hospital/hospital-shell.tsx, entity-manager.tsx, role-home.tsx
- src/routes/admin.index.tsx, admin.$section.tsx, reception.index.tsx, doctor.index.tsx, patient.index.tsx

Modified files
- src/routes/__root.tsx (hospital shell for /admin /reception /doctor /patient)
- src/routes/login.tsx (role picker)

Your old clinic pages (/, /appointments, ...) are untouched.
