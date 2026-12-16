# Sigurnost, praćenje i pregled dizajna

- Number: 12
- Topic: Security, observability, and system design
- Owner: coordinating agent
- Status: drafting (Croatian slide draft, 2026-12-10; Croatian chapter not written yet)
- Authoring language: Croatian
- Croatian content review: pending lecturer review
- English translation review: not started (`chapter.qmd` and `slides.qmd` are still the old English build samples)
- Croatian revision translated: not yet recorded
- Terminology: consult `../../references/terminology.md`; new provisional terms recorded there
- Intended duration: 60 minutes, including discussion and recap (plan below totals 60)
- Prerequisites and earlier lecture dependencies: Lectures 01–11; directly 01 (fallacies, invariants), 03 (retries), 05 (clock skew), 08 (SLO, outbox, fault injection), 10 (redelivery, queues), 11 (closing challenge "tko smije i kako znamo?")
- Learning outcomes: justify a design using an invariant, failure scenario, and observable evidence (COURSE.md outcome); distinguish authentication from authorization; explain what a bearer token (JWT) carries and who verifies it; recognise broken object level authorization; explain why network location is not trust (zero trust); distinguish metrics, logs and traces; name the four golden signals and alert on symptoms; read a trace.
- Scope and exclusions: authentication vs authorization, bearer tokens and JWT claims, BOLA (OWASP API1:2023), service identity and least privilege, zero trust, observability signals, golden signals, SLO burn-rate alerting (notes), tracing and traceparent, design argument (invariant – failure – mechanism – evidence), course recap. Mentioned only: mTLS, OAuth flows. Deferred: cryptography details, OAuth/OIDC flows, log aggregation tools.

## Story

Opens with the Lecture 11 closing challenge (12 services, "my submission disappeared"). Running question: student 1042 changes `/predaje/7731` to `/predaje/7732` and gets another student's submission; the gateway checked the token and Predaje trusts the internal network. Vote: A firewall / B Predaje checks the owner of every submission / C stricter token check at the gateway. Authentication and authorization → token → object-level authorization → between services → simulator 1 → three signals → golden signals → trace → simulator 2 (includes "the submission disappeared") → defending a design → worked example → pair exercise → the course in one table → back to the vote → anti-patterns → recap → project defence → project application.

## Timed outline

Timings include explanation and student participation. `timing.json` is the machine-readable plan. This is a plan, not a classroom rehearsal.

| Slide | Minutes | Topic |
| --- | --- | --- |
| 1 | 0–0:30 | Sigurnost, praćenje i pregled dizajna |
| 2 | 0:30–1 | Evidencija prisutnosti (zajednički slajd) |
| 3 | 1–3:30 | Zadatak: tko smije i kako znamo? |
| 4 | 3:30–5:30 | Tuđa predaja |
| 5 | 5:30–6:30 | Što trebamo znati da bismo odlučili? |
| 6 | 6:30–10 | Tko je, a što smije |
| 7 | 10–13 | Token putuje sa zahtjevom |
| 8 | 13–16 | Provjera ovlasti nad objektom |
| 9 | 16–18:30 | Između usluga |
| 10 | 18:30–22:30 | Simulator: tko smije? |
| 11 | 22:30–25:30 | Tri izvora dokaza |
| 12 | 25:30–28 | Četiri zlatna signala |
| 13 | 28–31:30 | Trag zahtjeva |
| 14 | 31:30–35:30 | Simulator: trag zahtjeva |
| 15 | 35:30–39 | Kako obraniti dizajn |
| 16 | 39–42:30 | Primjer: predaja do roka |
| 17 | 42:30–48 | Vježba: pregled dizajna u paru |
| 18 | 48–51 | Kolegij u jednoj tablici |
| 19 | 51–53 | Natrag na početak: tuđa predaja |
| 20 | 53–54 | 🔥 Kako napraviti nesiguran i neproziran sustav |
| 21 | 54–55:30 | Sažetak |
| 22 | 55:30–59 | Za obranu projekta |
| 23 | 59–60 | Za vaš projekt: sigurnost i dokazi |

## Language workflow

Croatian is written first (`slides.hr.qmd`, `*.hr.svg/pdf`, Croatian strings in `access.js` and `trace.js`). After lecturer review, write `chapter.hr.qmd`, then translate into `chapter.qmd` and `slides.qmd`, produce English diagram variants and add English strings to the simulators.

## Review checklist


- [ ] Learning outcomes are covered by the chapter and slides (slides only so far).
- [ ] Chapter is understandable without the slides (chapter not written).
- [x] Technical claims, examples, and sources have been checked (see `sources.md`; open points below).
- [x] Assumptions, failure models, and tradeoffs are explicit where relevant.
- [x] Exercises and discussion prompts align with the outcomes.
- [x] Terminology recorded as provisional in the shared dictionary.
- [ ] Croatian chapter and slides have passed lecturer review.
- [ ] English translation reflects the recorded Croatian revision.
- [ ] Lecturer translation choices are recorded in the dictionary and applied consistently.
- [ ] Both language exports have passed visual review (Croatian HTML only so far).
- [x] Slide sequence and speaker notes support classroom teaching.
- [x] Diagrams are readable and asset provenance is recorded.
- [ ] Essential visual steps are understandable in the static PDF as well as the slides (no chapter yet).
- [x] Timing totals 60 minutes, including student participation.
- [x] Lecturer and faculty names are correct.
- [x] Review findings and remaining issues are recorded below.

## Review notes

2026-12-10 — Croatian slide draft: 21 content slides plus title and the shared attendance slide (23 total, 60 minutes), Definitions 12.1–12.5, four original diagrams (`draw_diagrams.py`), two interactive simulators (`access.js`: gateway check, service token and owner check, trust in the internal network, six requests; `trace.js`: four situations of one POST /predaje trace, students click the span that explains the problem). Croatian HTML built; browser check passed on all 23 slides; both simulators driven headlessly without script errors. Open points for the lecturer:

- As the last lecture it ends with "Za obranu projekta" instead of a challenge for a next lecture; it refers to the defence rules in lecture 00. Check that the three expectations match the actual defence rules.
- The worked example rule "deadline by database time, not node time" is a design suggestion, not a quoted source.
- mTLS is mentioned only in speaker notes, without a source.
