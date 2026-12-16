# Vrijeme i poredak događaja

- Number: 05
- Topic: Time and event ordering
- Owner: coordinating agent
- Status: drafting (full Croatian draft: slides and chapter, 2026-12-09)
- Authoring language: Croatian
- Croatian content review: pending lecturer review
- English translation review: not started (`chapter.qmd` and `slides.qmd` are still the old English build samples)
- Croatian revision translated: not yet recorded
- Terminology: consult `../../references/terminology.md`; new provisional terms recorded there
- Intended duration: 60 minutes, including discussion and recap (plan below totals 60)
- Prerequisites and earlier lecture dependencies: Lecture 01 (timeout, partially synchronous model, Cassandra "newer timestamp wins", etcd), Lecture 03 (deadline), Lecture 04 (TTL, lease, DynamoDB Lock Client stopwatch, two-devices example, closing challenge with two registries)
- Learning outcomes: see `chapter.hr.qmd` (six outcomes); in short: explain clock drift and skew; describe NTP's offset estimate and its error bound; choose a monotonic clock for durations; show why wall-clock timestamps can contradict causal order (LWW); apply happens-before and concurrency; compute Lamport and vector timestamps and say what each can conclude. The COURSE.md outcome "distinguish causal order from wall-clock timestamp order" is the core of slides 13–22.
- Scope and exclusions: quartz drift, atomic clocks, UTC and leap seconds (smearing), NTP offset/delay and slew/step/panic, time-of-day vs monotonic clocks, LWW with skewed clocks, happens-before, concurrency, Lamport clocks with tie-break, vector clocks and their order. Deferred: broadcast ordering (10; see legacy note on RS-04), replication and conflict resolution (06), leader-based ordering (07), hybrid logical clocks and TrueTime (mentioned only in the design challenge notes), PTP.

## Story

Opens with the Lecture 04 closing challenge (two registry copies) and turns it into "when copies disagree, which value is newer?". Running question: a student submits v1 (saved by replica A), gets a confirmation, then submits v2 (saved by replica B); how should the system decide which version is final? (vote: newer timestamp / arrival order / counter carried by messages). Physical clocks first (drift → UTC and leap seconds → NTP and simulator 1 → slew/step → monotonic clock), then the failure of answer A (LWW with B's clock 4 s behind), happens-before and concurrency on the same diagram, Lamport and vector clocks on the same diagram, simulator 2 (three kinds of timestamps), pair exercise (two devices from 04 with version vectors), back to the vote, anti-patterns, recap, design challenge (deadline 23:59:59 across replicas, leading to 06/07), project application.

## Timed outline

Timings include explanation and student participation. `timing.json` is the machine-readable plan. This is a plan, not a classroom rehearsal.

| Slide | Minutes | Topic |
| --- | --- | --- |
| 1 | 0–0:30 | Vrijeme i poredak događaja |
| 2 | 0:30–1 | Evidencija prisutnosti (zajednički slajd) |
| 3 | 1–4 | Zadatak: dva registra |
| 4 | 4–6:30 | Koja je verzija konačna? |
| 5 | 6:30–7:30 | Što trebamo znati da bismo odlučili? |
| 6 | 7:30–9 | Gdje sustavi koriste vrijeme? |
| 7 | 9–11:30 | Satovi se razilaze |
| 8 | 11:30–14 | Atomski satovi, UTC i prijestupne sekunde |
| 9 | 14–17:30 | NTP: koliko je sat poslužitelja ispred? |
| 10 | 17:30–20:30 | Simulator: NTP i nesimetrična mreža |
| 11 | 20:30–22 | Postupno ili skokom |
| 12 | 22–24:30 | Trajanje mjerimo monotonim satom |
| 13 | 24:30–27 | Vremenske oznake nisu uzročni poredak |
| 14 | 27–31 | Dogodilo se prije |
| 15 | 31–34 | Konkurentni događaji i vježba |
| 16 | 34–38 | Lamportov sat |
| 17 | 38–39:30 | Što Lamportov sat ne zna |
| 18 | 39:30–43 | Vektorski sat |
| 19 | 43–44:30 | Usporedba vektora |
| 20 | 44:30–48:30 | Simulator: tri vrste vremenskih oznaka |
| 21 | 48:30–52 | Vježba: dva uređaja, dvije verzije |
| 22 | 52–54 | Natrag na početak: koja je verzija konačna? |
| 23 | 54–55 | 🔥 Kako napraviti loš poredak |
| 24 | 55–56:30 | Sažetak |
| 25 | 56:30–59 | Osmislite sljedeći korak: rok u 23:59 |
| 26 | 59–60 | Za vaš projekt: vrijeme i poredak |

## Language workflow

Croatian is written first (`chapter.hr.qmd`, `slides.hr.qmd`, `*.hr.svg/pdf`, Croatian strings in `ntp-sync.js` and `clock-order.js`). After lecturer review, translate into `chapter.qmd` and `slides.qmd`, produce English diagram variants from `assets/draw_diagrams.py` and add English strings to the simulators.

## Review checklist

- [x] Learning outcomes are covered by the chapter and slides.
- [x] Chapter is understandable without the slides.
- [x] Technical claims, examples, and sources have been checked (see `sources.md`).
- [x] Assumptions, failure models, and tradeoffs are explicit where relevant.
- [x] Exercises and discussion prompts align with the outcomes; the chapter includes suggested reasoning.
- [x] Terminology recorded as provisional in the shared dictionary.
- [ ] Croatian chapter and slides have passed lecturer review.
- [ ] English translation reflects the recorded Croatian revision.
- [ ] Lecturer translation choices are recorded in the dictionary and applied consistently.
- [ ] Both language exports have passed visual review (Croatian only so far).
- [x] Slide sequence and speaker notes support classroom teaching.
- [x] Diagrams are readable and asset provenance is recorded.
- [x] Essential visual steps are understandable in the static PDF as well as the slides.
- [x] Timing totals 60 minutes, including student participation.
- [x] Lecturer and faculty names are correct.
- [x] Review findings and remaining issues are recorded below.

## Review notes

2026-12-09 — Croatian slide draft: 24 content slides plus title and the shared attendance slide (26 total, 60 minutes), Definitions 5.1–5.5, six original diagrams in one running scenario (studentica, replica A, replica B), two interactive simulators (`ntp-sync.js`: NTP offset estimate with asymmetric delays and slew/step/panic; `clock-order.js`: physical, Lamport and vector timestamps on the same diagram, adjustable skew of replica B, LWW outcome, causality violations and pairwise comparison). Croatian HTML built; browser check passed on all 26 slides. Open points for the lecturer:

- NTP slew/step/panic thresholds are ntpd defaults as quoted by Kleppmann; other clients (chrony, systemd-timesyncd) differ.
- Google Spanner (TrueTime, commit wait) is mentioned only in the design-challenge notes and was not re-read in this session.
- The legacy recommendation to teach broadcast ordering between 05 and 06 is not applied; broadcast stays in 10.

2026-12-09 — Croatian chapter written from the slide draft (lecturer request): Definitions 5.1–5.5 identical to the slides, six figures (vector PDFs), worked NTP numbers, six exercises with suggested reasoning (drift, NTP, monotonic clock, happens-before, Lamport and vector on a new P/Q/R scenario, two devices). Croatian PDF built (14 pages) and checked visually. Symbols →, ∥ and ⟨ ⟩ are typeset as math in the PDF. Figure captions read "Figure N" as in the other Croatian chapters (shared build setting, not changed here).
