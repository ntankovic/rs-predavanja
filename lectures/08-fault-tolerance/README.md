# Otpornost na kvarove i oporavak

- Number: 08
- Topic: Fault tolerance and recovery
- Owner: coordinating agent
- Status: drafting (Croatian slide draft, 2026-12-09; Croatian chapter not written yet)
- Authoring language: Croatian
- Croatian content review: pending lecturer review
- English translation review: not started (`chapter.qmd` and `slides.qmd` are still the old English build samples)
- Croatian revision translated: not yet recorded
- Terminology: consult `../../references/terminology.md`; new provisional terms recorded there
- Intended duration: 60 minutes, including discussion and recap (plan below totals 60)
- Prerequisites and earlier lecture dependencies: Lecture 01 (timeouts, crash-recovery model, retry storms), Lecture 02 (chain availability), Lecture 03 (retries, backoff, idempotency key stored atomically with the effect), Lecture 06 (replicas, WAL shipping), Lecture 07 (failover, terms, fencing, closing challenge "ispad usred zahtjeva")
- Learning outcomes: distinguish a fault from a failure and name single points of failure; read availability targets (nines, SLI/SLO/SLA) and explain why faster recovery raises availability; explain why a timeout-based failure detector can be wrong; say what survives a crash (memory, fsync, WAL, replicas, external effects); describe a recovery plan for a crash during request processing (COURSE.md outcome) using idempotency keys, a transactional outbox and at-least-once queues with idempotent consumers; contain failures with restarts and circuit breakers.
- Scope and exclusions: fault vs failure, fault tolerance, SPOF, availability and nines, SLI/SLO/SLA and error budget (notes), recovery time arithmetic, failure detectors (perfect vs eventually perfect), durability (fsync, WAL), crash points in a multi-step request, transactional outbox, queue visibility timeout, checkpoints, Kubernetes probes, circuit breaker, chaos testing (anti-pattern slide). Not repeated from 03: retry semantics, backoff with jitter, idempotency key details. Deferred: transactions across services, 2PC and sagas (09), messaging guarantees in depth (10).

## Story

Opens with the Lecture 07 closing challenge (leader commits and crashes before replying), answered with the idempotency key from 03, then widens it: the portal saves a submission, sends a confirmation e-mail and replies; the server crashes right after saving. Vote: A resend everything from the last hour / B record "send" in the same transaction / C send first, then save. Fault vs failure → availability and nines → faster recovery → failure detector → what survives a crash → WAL → crash points → transactional outbox → queue worker crash → simulator 1 → pair exercise (recovery plan per situation) → Kubernetes probes → circuit breaker → simulator 2 → back to the vote → anti-patterns → recap → design challenge (two services, one registration; leads to 09) → project application.

## Timed outline

Timings include explanation and student participation. `timing.json` is the machine-readable plan. This is a plan, not a classroom rehearsal.

| Slide | Minutes | Topic |
| --- | --- | --- |
| 1 | 0–0:30 | Otpornost na kvarove i oporavak |
| 2 | 0:30–1 | Evidencija prisutnosti (zajednički slajd) |
| 3 | 1–4 | Zadatak: ispad usred zahtjeva |
| 4 | 4–6:30 | Spremljeno, a potvrde nema |
| 5 | 6:30–7:30 | Što trebamo znati da bismo odlučili? |
| 6 | 7:30–11 | Kvar i ispad |
| 7 | 11–14 | Dostupnost i devetke |
| 8 | 14–16:30 | Brz oporavak vrijedi koliko i rijedak kvar |
| 9 | 16:30–19:30 | Detektor ispada |
| 10 | 19:30–22:30 | Što preživi rušenje? |
| 11 | 22:30–25 | Zapis unaprijed (WAL) |
| 12 | 25–28 | Rušenje usred obrade zahtjeva |
| 13 | 28–31:30 | Transakcijski outbox |
| 14 | 31:30–34:30 | Radnik iz reda se sruši |
| 15 | 34:30–39 | Simulator: rušenje usred obrade |
| 16 | 39–43 | Vježba: plan oporavka |
| 17 | 43–45:30 | Ponovno pokretanje: provjere u Kubernetesu |
| 18 | 45:30–48:30 | Prekidač: kvar ne smije putovati |
| 19 | 48:30–52 | Simulator: prekidač |
| 20 | 52–54 | Natrag na početak: točno jedna potvrda? |
| 21 | 54–55 | 🔥 Kako napraviti loš oporavak |
| 22 | 55–56:30 | Sažetak |
| 23 | 56:30–59 | Osmislite sljedeći korak: dvije usluge, jedna prijava |
| 24 | 59–60 | Za vaš projekt: plan oporavka |

## Language workflow

Croatian is written first (`slides.hr.qmd`, `*.hr.svg/pdf`, Croatian strings in `recovery.js` and `breaker.js`). After lecturer review, write `chapter.hr.qmd`, then translate into `chapter.qmd` and `slides.qmd`, produce English diagram variants from `assets/draw_diagrams.py` and add English strings to the simulators.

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

2026-12-09 — Croatian slide draft: 22 content slides plus title and the shared attendance slide (24 total, 60 minutes), Definitions 8.1–8.6, six original diagrams (`draw_diagrams.py`), two interactive simulators (`recovery.js`: step order save/send/outbox, crash point, portal retry without/with key, relay crash; `breaker.js`: 60 s timeline, 8 workers, dependency outage 15–40 s, breaker threshold and pause). Croatian HTML built; browser check passed on all 24 slides; both simulators driven headlessly without script errors. Open points for the lecturer:

- "Kvar (fault)" is new; "ispad (failure)" follows the approved dictionary entry. Check that "kvar" fits the earlier lectures' wording.
- The Kubernetes advice that liveness probes should not check external dependencies is marked in the notes as common practice; it is not quoted from the cited page.
- The breaker simulator is a simplification (consecutive timeouts, single trial call, others fail fast while half-open).
- The 08 sample scaffold outcome is kept; legacy RS-05 quorum pages were already used in 06.
