# Konsenzus i izbor vođe

- Number: 07
- Topic: Consensus and leader election
- Owner: coordinating agent
- Status: drafting (Croatian slide draft, 2026-12-09; Croatian chapter not written yet)
- Authoring language: Croatian
- Croatian content review: pending lecturer review
- English translation review: not started (`chapter.qmd` and `slides.qmd` are still the old English build samples)
- Croatian revision translated: not yet recorded
- Terminology: consult `../../references/terminology.md`; new provisional terms recorded there
- Intended duration: 60 minutes, including discussion and recap (plan below totals 60)
- Prerequisites and earlier lecture dependencies: Lecture 01 (partially synchronous model, timeouts, safety and liveness), Lecture 03 (retries), Lecture 04 (lease, service discovery), Lecture 05 (logical clocks), Lecture 06 (leader and followers, quorums w + r > n, linearizability, closing challenge "vođa se sruši")
- Learning outcomes: state the consensus problem and why it gives a replicated log; name the system-model assumptions and the FLP consequence (safety without clocks, liveness with timeouts); explain terms, one vote per term and majority election; explain the role of a majority in a three-node group (COURSE.md outcome); define a committed entry and apply the vote restriction to given logs; use consensus through existing services and fencing tokens.
- Scope and exclusions: manual failover, consensus definition, replicated log (state machine replication), system model and FLP, Raft roles, terms and elections, majority overlap, split brain under partition, log replication and commit, election restriction, reads from a possibly deposed leader, etcd/ZooKeeper/Consul, fencing tokens. Deferred: total order broadcast in detail (10), Paxos internals, Byzantine consensus (mentioned only), membership changes and snapshots, client idempotency and recovery (08, design challenge).

## Story

Opens with the Lecture 06 closing challenge (leader crashes at 23:59:30) and turns it into the running question: leader A is cut off from B and C but still runs; how do we stop both sides from accepting submissions? Vote: A shorter timeout / B every decision needs a majority / C A is always leader. Manual failover → consensus → replicated log → assumptions and FLP → Raft roles → term and election → why a majority → partition with two leaders → simulator → log replication and commit → vote restriction → pair exercise (who can win, five logs) → reads from a deposed leader → consensus in practice → fencing token → back to the vote → anti-patterns → recap → design challenge (crash after commit, before reply; leads to 08) → project application.

## Timed outline

Timings include explanation and student participation. `timing.json` is the machine-readable plan. This is a plan, not a classroom rehearsal.

| Slide | Minutes | Topic |
| --- | --- | --- |
| 1 | 0–0:30 | Konsenzus i izbor vođe |
| 2 | 0:30–1 | Evidencija prisutnosti (zajednički slajd) |
| 3 | 1–4 | Zadatak: vođa se sruši |
| 4 | 4–6:30 | Kako spriječiti dva vođe? |
| 5 | 6:30–7:30 | Što trebamo znati da bismo odlučili? |
| 6 | 7:30–9 | Ručna zamjena vođe |
| 7 | 9–12 | Problem konsenzusa |
| 8 | 12–15 | Replicirani dnevnik |
| 9 | 15–18 | Pretpostavke: sigurnost ne ovisi o satovima |
| 10 | 18–20:30 | Uloge u Raftu |
| 11 | 20:30–24 | Mandat i izbor vođe |
| 12 | 24–27 | Zašto većina? |
| 13 | 27–30 | Particija: dva čvora misle da su vođa |
| 14 | 30–35 | Simulator: Raft |
| 15 | 35–38 | Replikacija dnevnika i potvrda |
| 16 | 38–41 | Tko smije postati vođa? |
| 17 | 41–45:30 | Vježba: tko može postati vođa? |
| 18 | 45:30–47:30 | Čitanje: i vođa može biti zastario |
| 19 | 47:30–49:30 | Konsenzus u praksi |
| 20 | 49:30–52 | Token ograde: zaštita od starog vođe |
| 21 | 52–54 | Natrag na početak: kako spriječiti dva vođe? |
| 22 | 54–55 | 🔥 Kako napraviti loš konsenzus |
| 23 | 55–56:30 | Sažetak |
| 24 | 56:30–59 | Osmislite sljedeći korak: ispad usred zahtjeva |
| 25 | 59–60 | Za vaš projekt: jedan vođa |

## Language workflow

Croatian is written first (`slides.hr.qmd`, `*.hr.svg/pdf`, Croatian strings in `raft.js`). After lecturer review, write `chapter.hr.qmd`, then translate into `chapter.qmd` and `slides.qmd`, produce English diagram variants from `assets/draw_diagrams.py` and add English strings to the simulator.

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

2026-12-09 — Croatian slide draft: 23 content slides plus title and the shared attendance slide (25 total, 60 minutes), Definitions 7.1–7.4, seven original diagrams (`draw_diagrams.py`), one interactive simulator (`raft.js`: 3 or 5 nodes, randomized election timeouts, RequestVote with the up-to-date check, AppendEntries with consistency check and truncation, commit by majority of current-term entries, crash/restart with stable state, partition with the leader in the minority). Croatian HTML built; browser check passed on all 25 slides; simulator driven headlessly (election, commit, leader crash and re-election, partition and heal) without script errors. Open points for the lecturer:

- The simulator omits the no-op entry at the start of a term, client retries and redirects; after a partition heals, the old leader's uncommitted entry is removed only when the new leader writes to that index (correct Raft behaviour, but students may expect it to vanish at once).
- ZooKeeper/Zab is cited via Kleppmann's notes; the ZooKeeper documentation page tried returned 404. The Kafka/ZooKeeper remark is spoken only and unverified.
- The etcd lock revision as a fencing token (speaker note) is not verified.
- FLP is cited via Kleppmann (Fischer, Lynch, Paterson 1985 not re-read).
