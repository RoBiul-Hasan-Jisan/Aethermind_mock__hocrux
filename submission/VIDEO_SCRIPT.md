# Pitch video script (179.8 s)

Follows the rulebook's time plan (section 3.3). Narration: Kokoro TTS, voice "af_heart" (an open-weights AI voice, Apache 2.0), disclosed on screen and in the README. Music: original ambient track synthesised in code for this video. Footage: real screen recordings of the deployed prototype, plus one deck slide and an end card. Subtitles: `subtitles.srt`, also burned into the video.


## Introduction and problem (0:00–0:30)

**0:00**: Hi, we're Team Hocrux, and this is Saathi: follow-up care for small clinics in Bangladesh.

**0:07**: Here's the problem. In Bangladesh, care often stops when the appointment ends. Households pay nearly eighty percent of health costs themselves. Only one in five adults with high blood pressure has it under control. And at two large hospitals, almost six in ten patients came with no referral. After the visit, nobody owns the follow-up.


## How it works and the technology (0:30–2:25)

**0:30**: Saathi gives a clinic one place to run follow-ups and referrals until they're actually finished. Let's follow one patient.

**0:38**: This is Rokeya, fifty-eight, from Sitakunda, living with diabetes and high blood pressure. She's fictional; her story isn't. Her doctor signs a follow-up plan, and Saathi only schedules what the doctor approved.

**0:52**: Three days later, Rokeya replies in Bangla, by voice, the way she'd talk to a neighbour. This transcript is pre-written; in the build phase, a speech model will draft it for her to check.

**1:04**: A language model then drafts a short note for the clinic. Every line links back to her exact words. If she didn't say it, it's marked unknown, never guessed. And a coordinator approves each line.

**1:17**: Approved gaps become tasks, each with an owner and a due date. Call her about the refill. Book the eye check closer to home.

**1:26**: When the specialist is done, the summary comes straight back to her doctor. The loop closes, and nobody falls through the cracks.

**1:34**: Doctors, coordinators, specialists, labs, pharmacies and family caregivers each see only what they need, and only what Rokeya allows.

**1:43**: Each role gets its own workspace: a Care Passport and Bangla reminders for Rokeya, and a queue of open referrals for her doctor.

**1:53**: Now, the architecture. AI only does the language work: Bangla speech to text, using open models like Whisper fine-tunes, and evidence-linked extraction into a fixed schema. Deciding what's overdue is plain, auditable code. And a person signs off on every draft.

**2:11**: The prototype is React, TypeScript and Tailwind on Vercel, with illustrative data and no AI running yet. From December eleventh, we build the backend, database and AI pipeline in ten days.


## UN SDG target 3.8 (2:25–2:45)

**2:25**: Saathi supports SDG target three point eight: universal health coverage. It keeps people inside care they've already started, and already paid for. We'll measure on-time follow-ups, completed referrals and time to review, against a baseline we collect first.


## Future plan (2:45–3:00)

**2:44**: We'll pilot with five to ten clinics in Chattogram. Patients use Saathi free; clinics pay twelve hundred taka a month, and we break even at about forty-eight clinics. Then, the whole country. Saathi: care that continues.

