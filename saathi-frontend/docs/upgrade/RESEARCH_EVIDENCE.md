# Saathi: research evidence pack

Compiled 2026-12-05. Every figure below was read from the linked source during this session. Database figures (World Bank, WHO GHO) were pulled live from the official APIs; the URL given is the human-readable indicator page or API query.

## Verified facts

| ID | Claim | Figure | Year (data) | Source title | Publisher | URL | Notes / caveats |
|---|---|---|---|---|---|---|---|
| F1 | Out-of-pocket spending dominates health financing in Bangladesh | **79.3%** of current health expenditure is out-of-pocket | 2023 | Out-of-pocket expenditure (% of current health expenditure), SH.XPD.OOPC.CH.ZS | World Bank WDI (source: WHO Global Health Expenditure Database) | https://data.worldbank.org/indicator/SH.XPD.OOPC.CH.ZS?locations=BD | Value 79.31. Latest non-null year in API at time of pull. |
| F2 | UHC service coverage is middling (SDG 3.8.1) | UHC Service Coverage Index = **54** (out of 100) | 2023 | UHC Service Coverage Index (SDG 3.8.1), UHC_INDEX_REPORTED | WHO Global Health Observatory | https://ghoapi.azureedge.net/api/UHC_INDEX_REPORTED?$filter=SpatialDim%20eq%20'BGD' | 52 in 2020-21, 54 in 2022-23. |
| F3 | Health costs push many households into catastrophic spending (SDG 3.8.2) | **24.4%** of population spent >10% of household budget on health; **8.5%** spent >25% | 2016 | FINPROTECTION_CATA_TOT_10_POP / _25_POP | WHO Global Health Observatory | https://ghoapi.azureedge.net/api/FINPROTECTION_CATA_TOT_10_POP?$filter=SpatialDim%20eq%20'BGD' | Latest year available is 2016 (HIES-based). Was 14.2% in 2010 at the 10% threshold, so it rose. Data is old; say "latest available". |
| F4 | Thin clinical workforce | **0.72 physicians per 1,000** people (= 7.2 per 10,000); nurses and midwives **0.66 per 1,000** | 2023 | Physicians (per 1,000 people), SH.MED.PHYS.ZS; Nurses and midwives (per 1,000), SH.MED.NUMW.P3 | World Bank WDI (source: WHO GHO) | https://data.worldbank.org/indicator/SH.MED.PHYS.ZS?locations=BD | Doctor time is scarce, which supports staff-side triage and review tools. |
| F5 | NCDs are the main cause of death | **63%** of deaths are from non-communicable diseases | 2021 | Cause of death, by non-communicable diseases (% of total), SH.DTH.NCOM.ZS | World Bank WDI (source: WHO Global Health Estimates) | https://data.worldbank.org/indicator/SH.DTH.NCOM.ZS?locations=BD | Value 63.07. |
| F6 | Large hypertension care gap | Among adults with hypertension: aware **54.3%**, treated **44.6%**, controlled (<140/90) **19.3%** (2022). Was 42.4% / 37.0% / 12.5% in 2017-18 | BDHS 2017-18 and 2022 | Hypertension Control in Bangladesh: Changes, Sociodemographic Variation, and Socioeconomic Inequality from the 2017-18 to 2022 Bangladesh Demographic and Health Surveys (Monower et al.) | Global Heart (World Heart Federation / Ubiquity Press), 2026 | https://reference-global.com/article/10.5334/gh.1575 | Peer-reviewed secondary analysis of BDHS. Roughly 4 in 5 hypertensive adults are not controlled. |
| F7 | Patients miss follow-up visits even in a strong national programme | Missed-visit (loss-to-follow-up) rate in Bangladesh HEARTS: **53%** at baseline (Jul 2020), **26%** in May 2026. Automated SMS reminders raised attendance among overdue patients from **20.7% to 26.5%** in a randomized test | 2020-2026 | Bangladesh HEARTS: Lessons Learned from a National Hypertension Control Program, 2018-2026 (Jubayer et al.) | Global Heart, 2026 | https://reference-global.com/article/10.5334/gh.1595 | Public-sector UHC NCD corners, not private clinics. Even after major investment about 1 in 4 patients still miss visits. Programme had 739,057 enrolled patients by May 2026; BP control 59%. |
| F8 | Referral system is weak; most tertiary patients bypass it | **59%** (485/822) of tertiary-hospital patients were self-referred; **58%** were unaware of the referral system. Top reasons: inadequate treatment (28%), inadequate facilities (23%) | 2024 | Patient self-referral patterns in a developing country: characteristics, prevalence, and predictors (Hasan et al.) | BMC Health Services Research 24:651, 2024 | https://pmc.ncbi.nlm.nih.gov/articles/PMC11110194/ | Two tertiary hospitals only; not nationally representative. |
| F9 | Phones are near-universal; personal ownership and internet lag | People aged 5+: **89.6%** use a mobile phone, **65.6%** own one, **59.2%** use the internet. **75.1%** of households have a smartphone | Apr-Jun 2026 | "Mobile phone use reaches 89.6% in Bangladesh: BBS" (reporting BBS ICT Access and Use Survey 2025-26, Q4) | The Daily Star, 2026 (data: Bangladesh Bureau of Statistics) | https://thedailystar.net/news/technology/news/mobile-phone-use-reaches-896-bangladesh-bbs-4278021 | Secondary report of BBS data; original BBS release not opened. Gap between use and ownership means shared phones, so design for SMS/voice and caregiver numbers, not only an app. |
| F10 | Large regulated private facility sector | **15,233** licensed private hospitals, clinics, diagnostic centres and blood banks; about **1,027** operating without a valid licence | 2024 (Feb) | "Over 1,000 private medical centres run without licence" (DGHS report to High Court) | The Daily Star, 2024 | https://www.thedailystar.net/node/3541471 | Count includes blood banks; secondary news report of a DGHS filing. Use as "15,000+ licensed private facilities". |
| F11 | Chattogram is the 2nd-largest division | Chattogram division population **34,178,581** (**20.13%** of national adjusted total of 169,828,911) | Census 2022 (adjusted) | Adjusted division-wise population, Population and Housing Census 2022 | Bangladesh Sangbad Sangstha (BSS, state news agency), Apr 2023, reporting BBS | https://www.bssnews.net/news-flash/119990 | Post-enumeration-adjusted figure. Final BBS community report PDF not opened. |

### How the facts support the pitch (one line each)
- F1, F3: patients pay most costs themselves, so avoidable repeat visits, lost reports and duplicated tests hurt households directly.
- F5, F6, F7: chronic NCD care depends on sustained follow-up, and follow-up is where it fails.
- F7 (SMS result): simple digital reminders measurably move attendance in Bangladesh, which supports the check-in mechanism. The effect is modest, so human review still matters.
- F8: referrals are not closed-loop today.
- F9: reach patients by phone/SMS in Bangla; do not assume a smartphone per patient.
- F10, F11: a large private clinic market and a big pilot region.

## Competitor matrix

Only public information opened this session. "Unknown" means the opened page did not say.

| Product | What it is | Primary customer | Clinic-driven follow-up / closed-loop referral | Bangla support | Source URL |
|---|---|---|---|---|---|
| DocTime (BD) | Telehealth app: video consults, home diagnostics, medicine, corporate packages | Patients (B2C), plus employers/NGOs | Partial: site menu lists "Follow-up Consultations" and "Referrals" inside its own telehealth service. Not shown as a tool for an independent clinic's own patients | Partial (Bangla menu option and Bangla blog; full app coverage not confirmed) | https://doctime.com.bd/ |
| Praava Health (BD) | "Brick-and-click" provider: own family health centres, lab, pharmacy, imaging, patient portal | Urban middle-class patients (membership) | Partial: continuity via its own EHR and patient portal within its own clinics; no closed-loop referral to outside clinics described | Unknown | https://solve.mit.edu/solutions/11245 |
| Maya (BD) | Telehealth/Q&A app; AI triage routes questions to human experts; video consults | Consumers (many young women) plus B2B employers and insurers | No (not described; routing is to in-app experts, not to physical clinics) | Yes (automated answers in Bengali on 50 topics, per article) | https://techcrunch.com/2021/02/08/bangladesh-based-maya-a-startup-focused-on-accessible-healthcare-raises-2-2-million-seed-round |
| Arogga (BD) | Online pharmacy plus lab tests and online doctor consults | Individuals and families | No (not mentioned) | Unknown (page content in English) | https://www.arogga.com/ |
| MedEasy (BD) | Online pharmacy, video consults (23 specialties), home lab tests | Individuals and households | No (not mentioned) | Yes (English/Bangla switcher; app in both) | https://medeasy.health/ |
| OpenMRS (global, open source) | Open-source EMR platform adapted by implementers | Implementers / health programmes / facilities | Unknown (not on About page; would require custom modules) | Unknown (adapted per country by implementers) | https://openmrs.org/about/ |
| Bahmni (global, open source) | Open-source hospital system bundling OpenMRS, Odoo, OpenELIS; works offline | Hospitals and providers in low-resource settings | Unknown (not mentioned on home page) | Unknown | https://bahmni.org/ |
| Epic MyChart (US-led, global) | Patient portal licensed from Epic Systems; scheduling, results, meds, bills, virtual visits | Patients of Epic-using health systems (health systems license Epic) | Partial (portal for patients of large health systems; follow-up features depend on the health system's Epic build; not stated on page) | Unknown (language menu, languages not listed) | https://www.mychart.org/ |

## Differentiation

- **Clinic-side, not consumer-side.** The Bangladeshi players opened here (DocTime, Maya, Arogga, MedEasy) sell mainly to patients or employers and run their own doctors or pharmacy. Praava runs its own clinics. None of the opened pages describes a tool that an independent small or medium clinic uses to run follow-up for its own patients. Saathi sells to that clinic and keeps the clinic's doctor as the accountable clinician.
- **Closed-loop follow-up with human review.** Saathi tracks each follow-up plan and referral until it is closed (patient checked in, reviewed, referral attended or escalated). Clinic staff review each check-in with the supporting evidence linked. Evidence for the need: missed visits ran 26-53% in Bangladesh's national hypertension programme (F7), and 59% of tertiary patients bypass referral (F8). SMS reminders alone raised attendance among overdue patients only from 20.7% to 26.5% (F7), which suggests reminders need staff follow-through. Open-source EMRs (OpenMRS, Bahmni) are records platforms; closed-loop follow-up would have to be custom-built on them.
- **Bangla and shared phones.** Check-ins are in Bangla and built for the 89.6% who use a mobile phone, not only the 65.6% who own one (F9). Bangla alone is not unique, since MedEasy and Maya support it. The claim that holds up is the combination: Bangla, clinic-run, closed-loop, with human review. Do not claim "first" or "only" without further research.

## Not verified / excluded

- **STEPS 2018 / 2022 hypertension cascade figures:** DGHS factsheet found in search but not opened; excluded. BDHS-based figures (F6) used instead.
- **Diabetes awareness/treatment/control:** no source opened this session; excluded.
- **Private sector share of outpatient care:** only a 2003 World Bank assessment ("overwhelming majority of outpatient curative care") surfaced in search snippets; not opened and dated, so excluded.
- **Registered private facility total of 19,627 / 16,444 / 16,979:** seen only in search snippets with unclear dates; excluded in favour of F10.
- **"34% of hypertension patients did not return for follow-up till June 2022" (TBS News):** news report seen in search snippet only; superseded by peer-reviewed F7.
- **">50% dropout within 6 months in LMICs" (JMIR Res Protoc 2026 protocol):** not Bangladesh-specific and not opened; excluded.
- **BTRC subscriber counts and GSMA figures:** not searched due to time; F9 (BBS) used instead.
- **Chattogram health facility count:** not found; excluded.
- **Doctolib:** official sites returned 403 and the Wikipedia page returned 404; removed from the matrix.
- **Sasthya Seba / other BD telehealth:** not researched due to time.
- **WHO workforce threshold (e.g., 44.5 per 10,000):** not opened; do not cite.
- **World Bank internet-users indicator (IT.NET.USER.ZS):** API call timed out; not used.
