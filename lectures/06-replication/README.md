# Replikacija i konzistentnost

- Number: 06
- Topic: Replication and consistency
- Owner: coordinating agent
- Status: drafting (Croatian slide draft, 2026-12-09; Croatian chapter not written yet)
- Authoring language: Croatian
- Croatian content review: pending lecturer review
- English translation review: not started (`chapter.qmd` and `slides.qmd` are still the old English build samples)
- Croatian revision translated: not yet recorded
- Terminology: consult `../../references/terminology.md`; new provisional terms recorded there
- Intended duration: 60 minutes, including discussion and recap (plan below totals 60)
- Prerequisites and earlier lecture dependencies: Lecture 01 (latency, Cassandra), Lecture 02 (stateless replicas), Lecture 03 (messages, retries), Lecture 05 (closing challenge "rok u 23:59", happens-before, LWW, version vectors)
- Learning outcomes: explain why data is replicated and when more replicas help; describe leader-based replication and the sync/async trade-off; explain how replication lag produces a stale read (COURSE.md outcome); name and implement read-your-writes and monotonic reads; distinguish linearizability from eventual consistency; apply the quorum condition w + r > n; state the CAP choice during a partition.
- Scope and exclusions: leader-based replication (PostgreSQL primary/standby, WAL streaming), synchronous vs asynchronous replication, replication lag, read-your-writes and monotonic reads (LSN token sketch), linearizability, quorums, anti-entropy, eventual consistency, CAP. Deferred: failover and leader election (07), transactions and serializability (09), CRDTs and conflict resolution in depth (mentioned only), partitioning (11).

## Story

Opens with the Lecture 05 closing challenge (one node decides the deadline; copies must exist), then the running question: the student saves v2, sees "Spremljeno", reloads and sees v1. Vote: A always read from the leader / B wait for every replica / C remember the version of your write. Why replicate → how many replicas → leader and followers → when the leader confirms → replication lag (stale read) → simulator 1 → read guarantees → monotonic reads → read-your-writes in PostgreSQL (LSN) → exercise (name the guarantee) → linearizability → quorums → simulator 2 → eventual consistency and partitions (CAP) → pair exercise (which guarantee for which portal data) → back to the vote → anti-patterns → recap → design challenge (leader crashes at 23:59:30, leading to 07) → project application.

## Timed outline

Timings include explanation and student participation. `timing.json` is the machine-readable plan. This is a plan, not a classroom rehearsal.

| Slide | Minutes | Topic |
| --- | --- | --- |
| 1 | 0–0:30 | Replikacija i konzistentnost |
| 2 | 0:30–1 | Evidencija prisutnosti (zajednički slajd) |
| 3 | 1–4 | Zadatak: rok u 23:59 |
| 4 | 4–6 | Gdje je moja v2? |
| 5 | 6–7 | Što trebamo znati da bismo odlučili? |
| 6 | 7–9 | Zašto replicirati? |
| 7 | 9–11 | Koliko replika? |
| 8 | 11–14 | Replikacija s vođom |
| 9 | 14–17 | Kada vođa potvrđuje upis? |
| 10 | 17–20 | Zaostajanje replikacije |
| 11 | 20–24 | Simulator: vođa, sljedbenici i zaostajanje |
| 12 | 24–27 | Jamstva čitanja |
| 13 | 27–28:30 | Monotona čitanja |
| 14 | 28:30–31 | Čitaj vlastite upise u PostgreSQL-u |
| 15 | 31–34 | Vježba: koje je jamstvo prekršeno? |
| 16 | 34–38 | Linearizabilnost |
| 17 | 38–41 | Kvorumi: replikacija bez vođe |
| 18 | 41–45 | Simulator: kvorumi |
| 19 | 45–48 | Konačna konzistentnost i particija |
| 20 | 48–52 | Vježba: koje jamstvo za koji podatak? |
| 21 | 52–54 | Natrag na početak: gdje je moja v2? |
| 22 | 54–55 | 🔥 Kako napraviti lošu replikaciju |
| 23 | 55–56:30 | Sažetak |
| 24 | 56:30–59 | Osmislite sljedeći korak: vođa se sruši |
| 25 | 59–60 | Za vaš projekt: kopije podataka |

## Language workflow

Croatian is written first (`slides.hr.qmd`, `*.hr.svg/pdf`, Croatian strings in `replication-lag.js` and `quorum.js`). After lecturer review, write `chapter.hr.qmd`, then translate into `chapter.qmd` and `slides.qmd`, produce English diagram variants from `assets/draw_diagrams.py` and add English strings to the simulators.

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

2026-12-09 — Croatian slide draft: 23 content slides plus title and the shared attendance slide (25 total, 60 minutes), Definitions 6.1–6.7, seven original diagrams (`draw_diagrams.py`), two interactive simulators (`replication-lag.js`: leader and two followers, follower lag, read routing any/leader/read-your-writes, sync vs async with a follower outage; `quorum.js`: n, w, r, replicas down, write/read in the worst case, anti-entropy repair). Croatian HTML built; browser check passed on all 25 slides; both simulators driven headlessly without script errors. Open points for the lecturer:

- The LSN in the PostgreSQL code slide is illustrative; the read-your-writes routing is a sketch, not a library recommendation.
- The quorum simulator returns the newest version among answers and does no read repair; Kleppmann's point that quorums alone are not linearizable is in the speaker notes only.
- Terry et al. (1994) session guarantees are cited from memory of the paper, not re-read in this session.
- Cassandra documentation page shows version 5.0 marked as prerelease under `/doc/stable/`.
