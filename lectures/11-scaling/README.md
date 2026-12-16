# Particioniranje i skaliranje

- Number: 11
- Topic: Partitioning and scalability
- Owner: coordinating agent
- Status: drafting (Croatian slide draft, 2026-12-10; Croatian chapter not written yet)
- Authoring language: Croatian
- Croatian content review: pending lecturer review
- English translation review: not started (`chapter.qmd` and `slides.qmd` are still the old English build samples)
- Croatian revision translated: not yet recorded
- Terminology: consult `../../references/terminology.md`; new provisional terms recorded there
- Intended duration: 60 minutes, including discussion and recap (plan below totals 60)
- Prerequisites and earlier lecture dependencies: Lecture 01 (scale up/out, tail latency), Lecture 02 (single counter as bottleneck), Lecture 04 (cache and TTL), Lecture 06 (replication, leader per partition), Lecture 07 (leader as bottleneck), Lecture 10 (partition key and ordering in Kafka; closing challenge "50 000 studenata")
- Learning outcomes: identify how a partition key can create a hotspot (COURSE.md outcome); distinguish partitioning from replication; compare range and hash partitioning; spread a hot key with a suffix and name the read cost; explain why hash mod N moves most keys and how consistent hashing, virtual nodes and fixed slots reduce movement; apply cache-aside and its staleness; find where the bottleneck moves.
- Scope and exclusions: partitioning (sharding), partition key, range/hash/list partitioning, hotspots, write sharding, cross-partition queries, rebalancing (mod N, consistent hashing, virtual nodes, Redis hash slots, Kafka partitions), cache-aside, moving bottlenecks. Mentioned only: secondary indexes (as queries on other fields), tail latency. Deferred: observability and metrics (12), cross-partition transactions (09 covered).

## Story

Opens with the Lecture 10 closing challenge (50 000 students, one deadline). Running question: submissions are partitioned by course on 4 nodes; at the Programiranje deadline (3000 students) one node is at 100 %. Vote: A add nodes (8) / B key = student / C key = course + suffix 0–9. Partitioning → range or hash → comparison → hotspot → simulator 1 → splitting a hot key → cross-partition queries → adding a node → consistent hashing → fixed slots (Redis, Kafka) → simulator 2 → cache-aside → the bottleneck moves → pair exercise → back to the vote → anti-patterns → recap → design challenge (security, tracing, metrics; leads to 12) → project application.

## Timed outline

Timings include explanation and student participation. `timing.json` is the machine-readable plan. This is a plan, not a classroom rehearsal.

| Slide | Minutes | Topic |
| --- | --- | --- |
| 1 | 0–0:30 | Particioniranje i skaliranje |
| 2 | 0:30–1 | Evidencija prisutnosti (zajednički slajd) |
| 3 | 1–3:30 | Zadatak: 50 000 studenata |
| 4 | 3:30–5:30 | Jedan čvor na 100 % |
| 5 | 5:30–6:30 | Što trebamo znati da bismo odlučili? |
| 6 | 6:30–9:30 | Particioniranje |
| 7 | 9:30–13 | Po rasponu ili raspršivanjem |
| 8 | 13–15:30 | Raspon ili raspršivanje? |
| 9 | 15:30–19 | Vruća particija |
| 10 | 19–23 | Simulator: ključ particije |
| 11 | 23–25:30 | Razbijanje vrućeg ključa |
| 12 | 25:30–28:30 | Upiti preko particija |
| 13 | 28:30–31:30 | Dodajemo čvor |
| 14 | 31:30–34:30 | Konzistentno raspršivanje |
| 15 | 34:30–37:30 | Fiksni broj particija |
| 16 | 37:30–41:30 | Simulator: dodajemo čvor |
| 17 | 41:30–45 | Predmemorija |
| 18 | 45–47:30 | Usko grlo se seli |
| 19 | 47:30–52 | Vježba: odaberi ključ |
| 20 | 52–54 | Natrag na početak: jedan čvor na 100 % |
| 21 | 54–55 | 🔥 Kako napraviti loše particioniranje |
| 22 | 55–56:30 | Sažetak |
| 23 | 56:30–59 | Osmislite sljedeći korak: tko smije i kako znamo? |
| 24 | 59–60 | Za vaš projekt: particije |

## Language workflow

Croatian is written first (`slides.hr.qmd`, `*.hr.svg/pdf`, Croatian strings in `hotkey.js` and `rebalance.js`). After lecturer review, write `chapter.hr.qmd`, then translate into `chapter.qmd` and `slides.qmd`, produce English diagram variants and add English strings to the simulators.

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

2026-12-10 — Croatian slide draft: 22 content slides plus title and the shared attendance slide (24 total, 60 minutes), Definitions 11.1–11.4, five original diagrams (`draw_diagrams.py`), two interactive simulators (`hotkey.js`: key course/student/course+suffix, 4 or 8 nodes, load per node against capacity, nodes read for one course; `rebalance.js`: mod N, ring, ring with 32 virtual nodes, keys moved per add/remove, balance). Croatian HTML built; browser check passed on all 24 slides; both simulators driven headlessly without script errors. Open points for the lecturer:

- "Particija" now means both a data partition (11) and a network partition (06, 07). The slides warn about it; a different Croatian term for one of them may be better.
- `hotkey.js` numbers are illustrative (40 courses, capacity 1000 writes per minute).
- The vote recommends B, or C when submissions are mostly read by course. Confirm.
