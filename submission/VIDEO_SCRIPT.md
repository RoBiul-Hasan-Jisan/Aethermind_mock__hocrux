# Pitch video script (175 s)

Narration voice: macOS text-to-speech, "Samantha" (synthetic voice). Footage: screen recordings of the live prototype and slides from the pitch deck. Subtitles: `subtitles.srt`.

| # | Visual | Narration |
| --- | --- | --- |
| 1 | Title slide | We are Team Hocrux, and this is Saathi, connected care for small clinics in Bangladesh. |
| 2 | Problem slide | In Bangladesh, care often stops when the appointment ends. Households pay seventy-nine percent of health spending out of pocket. Only one in five adults with hypertension has it under control. And in one study of two tertiary hospitals, fifty-nine percent of patients bypassed the referral system. After the visit, nobody owns the follow-up. |
| 3 | Guided tour starts on the landing hero | Saathi gives small clinics one place to run follow-ups and referrals until they are finished. Our animated guide takes you through the prototype. |
| 4 | Care network | Patients, doctors, coordinators, specialists, labs, pharmacies and caregivers each see only what they need, and only what the patient allows. |
| 5 | CareLoop step 1 | Meet Rokeya, a fictional patient with diabetes and high blood pressure. |
| 6 | Step 2, plan | Her doctor signs a follow-up plan. Saathi never writes clinical plans. It only schedules what was approved. |
| 7 | Step 3, check-in | Three days later, Rokeya replies in Bangla, by voice. In the build phase, a speech model will turn this into text she can correct. |
| 8 | Step 4, evidence review | A language model drafts a short summary for clinic staff. Every line points to the exact Bangla words it came from, and anything she did not say stays unknown, never guessed. A coordinator accepts or corrects each line. |
| 9 | Step 5, clinic tasks | Accepted gaps become tasks with an owner and a due date. Call about the refill. Rebook the eye screening closer to home. |
| 10 | Step 6, referral returns | When the specialist visit is done, the summary returns to the referring doctor, and the loop closes. |
| 11 | Architecture | Under the hood, AI only handles language: Bangla speech to text, and evidence linked extraction, with retrieval limited to clinic approved documents. Deciding what is overdue is plain, auditable code, and a person approves every AI draft. |
| 12 | Patient dashboard | Patients get a Care Passport, reminders, and a simple Bangla interface. |
| 13 | Doctor dashboard | Doctors see their queue, consented history, and referrals waiting to close. |
| 14 | Intelligence Lab | Every step is documented with its failure modes, oversight and evaluation plan. We build the core product in ten days from December eleventh, and will measure word error rate, extraction accuracy, unsupported statements, and reviewer agreement. |
| 15 | End of tour | Everything shown today is a frontend prototype with illustrative data. |
| 16 | SDG slide | Saathi supports SDG target three point eight, universal health coverage, by keeping people inside care they have already started and paid for. We will track on-time follow-ups, completed referrals, time to review, and unresolved tasks, against a baseline we measure first. |
| 17 | Business slide | We launch with a pilot of five to ten clinics in Chattogram. Patients use Saathi free. Clinics pay twelve hundred taka a month, with break-even near forty-eight clinics. Then divisional cities, then the nation. Saathi. Care that continues. |
