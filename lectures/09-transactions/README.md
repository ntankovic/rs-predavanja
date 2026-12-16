# Raspodijeljene transakcije i tijekovi rada

- Number: 09
- Topic: Distributed transactions and workflows
- Owner: coordinating agent
- Status: drafting (Croatian slide draft, 2026-12-09; Croatian chapter not written yet)
- Authoring language: Croatian
- Croatian content review: pending lecturer review
- English translation review: not started (`chapter.qmd` and `slides.qmd` are still the old English build samples)
- Croatian revision translated: not yet recorded
- Terminology: consult `../../references/terminology.md`; new provisional terms recorded there
- Intended duration: 60 minutes, including discussion and recap (plan below totals 60)
- Prerequisites and earlier lecture dependencies: Lecture 01 (invariant), Lecture 02 (service boundaries), Lecture 06 (isolation vs replication consistency, linearizability), Lecture 07 (consensus, replicated log), Lecture 08 (WAL, outbox, idempotent steps, closing challenge "dvije usluge, jedna prijava")
- Learning outcomes: identify an invariant that spans two services (COURSE.md outcome); define atomic commit and contrast it with consensus; explain two-phase commit and why a coordinator crash blocks in-doubt participants; define a saga with compensations and explain why compensation is semantic; explain the missing isolation of sagas and the semantic-lock countermeasure; choose between one database, 2PC and a saga; keep workflow state durable.
- Scope and exclusions: distributed transaction, invariant across services, atomic commit vs consensus, 2PC, in-doubt transactions, PostgreSQL PREPARE TRANSACTION, saga, compensation, choreography vs orchestration, lack of isolation and semantic lock, durable workflows (Temporal). Mentioned only: Paxos Commit, 2PL vs 2PC. Deferred: messaging and event logs (10), partitioning and cross-shard transactions (11), isolation levels in depth.

## Story

Opens with the Lecture 08 closing challenge (two services, one registration). Running question: team T7 registers topic 12; Teme reserves it, Timovi rejects the team because T7 already has a topic; topic 12 stays reserved. Vote: A two-phase commit / B cancel the reservation after the rejection / C put Teme and Timovi in one database. Invariant across services → atomic commit → atomic commit vs consensus → 2PC → coordinator crash → 2PC in PostgreSQL → simulator 1 → saga → compensation is not undo → choreography vs orchestration → missing isolation → simulator 2 → pair exercise (one database, 2PC or saga) → durable workflows → back to the vote → anti-patterns → recap → design challenge (five services must learn about a confirmed topic; leads to 10) → project application.

## Timed outline

Timings include explanation and student participation. `timing.json` is the machine-readable plan. This is a plan, not a classroom rehearsal.

| Slide | Minutes | Topic |
| --- | --- | --- |
| 1 | 0–0:30 | Raspodijeljene transakcije i tijekovi rada |
| 2 | 0:30–1 | Evidencija prisutnosti (zajednički slajd) |
| 3 | 1–4 | Zadatak: dvije usluge, jedna prijava |
| 4 | 4–6 | Rezervirano, a tima nema |
| 5 | 6–7 | Što trebamo znati da bismo odlučili? |
| 6 | 7–10 | Pravilo preko dviju usluga |
| 7 | 10–13 | Atomarna potvrda |
| 8 | 13–15:30 | Atomarna potvrda nije konsenzus |
| 9 | 15:30–19:30 | Dvofazna potvrda (2PC) |
| 10 | 19:30–22:30 | Koordinator se sruši |
| 11 | 22:30–25:30 | 2PC u PostgreSQL-u |
| 12 | 25:30–29:30 | Simulator: dvofazna potvrda |
| 13 | 29:30–33 | Saga |
| 14 | 33–35:30 | Kompenzacija nije poništenje |
| 15 | 35:30–38:30 | Koreografija i orkestracija |
| 16 | 38:30–41:30 | Saga nema izolaciju |
| 17 | 41:30–45:30 | Simulator: saga |
| 18 | 45:30–50 | Vježba: 2PC, saga ili jedna baza? |
| 19 | 50–52 | Tijek rada mora preživjeti rušenje |
| 20 | 52–54 | Natrag na početak: rezervirano, a tima nema |
| 21 | 54–55 | 🔥 Kako napraviti lošu raspodijeljenu transakciju |
| 22 | 55–56:30 | Sažetak |
| 23 | 56:30–59 | Osmislite sljedeći korak: obavijesti svima |
| 24 | 59–60 | Za vaš projekt: radnja preko usluga |

## Language workflow

Croatian is written first (`slides.hr.qmd`, `*.hr.svg/pdf`, Croatian strings in `twopc.js` and `saga.js`). After lecturer review, write `chapter.hr.qmd`, then translate into `chapter.qmd` and `slides.qmd`, produce English diagram variants from `assets/draw_diagrams.py` and add English strings to the simulators.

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

2026-12-09 — Croatian slide draft: 22 content slides plus title and the shared attendance slide (24 total, 60 minutes), Definitions 9.1–9.4, five original diagrams (`draw_diagrams.py`), two interactive simulators (`twopc.js`: votes, coordinator crash after prepare or after a partial decision, recovery from the decision log; `saga.js`: failing step, compensations in reverse order, e-mail early, semantic lock, what another student sees). Croatian HTML built; browser check passed on all 24 slides; both simulators driven headlessly without script errors. Open points for the lecturer:

- The vote has no single right answer; "Natrag na početak" recommends C when possible, else B. Confirm.
- ISVU appears in the exercise as a familiar example of an external system.
- Paxos Commit and 2PL are mentioned only in speaker notes.
- The legacy RS-06 2PC slides call 2PC "a necessary primitive to achieve any consensus algorithm"; this lecture follows Kleppmann instead (atomic commit differs from consensus).
