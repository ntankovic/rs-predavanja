# Poruke i tokovi događaja

- Number: 10
- Topic: Messaging and stream processing
- Owner: coordinating agent
- Status: drafting (Croatian slide draft, 2026-12-10; Croatian chapter not written yet)
- Authoring language: Croatian
- Croatian content review: pending lecturer review
- English translation review: not started (`chapter.qmd` and `slides.qmd` are still the old English build samples)
- Croatian revision translated: not yet recorded
- Terminology: consult `../../references/terminology.md`; new provisional terms recorded there
- Intended duration: 60 minutes, including discussion and recap (plan below totals 60)
- Prerequisites and earlier lecture dependencies: Lecture 03 (RPC, at-most/at-least-once, exactly-once effect), Lecture 05 (happens-before, vector clocks), Lecture 07 (total order via replicated log), Lecture 08 (outbox, SQS visibility timeout, idempotent consumer), Lecture 09 (choreography; closing challenge "obavijesti svima")
- Learning outcomes: explain why a message consumer may see the same event twice (COURSE.md outcome); distinguish a queue (competing consumers) from publish-subscribe; relate ack order to at-most-once and at-least-once delivery; make a consumer idempotent with a processed-ID table; distinguish FIFO, causal and total order broadcast; explain a partitioned log, keys, offsets and consumer groups; recognise backpressure and consumer lag.
- Scope and exclusions: message broker, queue vs publish-subscribe, acknowledgements and redelivery, delivery semantics, idempotent consumer, poison message and dead-letter queue, broadcast ordering (FIFO, causal, total; from legacy RS-04), causal hold-back, partitioned log, offsets, consumer groups, push vs pull and prefetch, gossip. Mentioned only: Kafka exactly-once within Kafka. Deferred: partition key choice and hotspots (11), stream processing operators (windows, joins), broadcast algorithms in detail.

## Story

Opens with the Lecture 09 closing challenge (five services must learn about a confirmed topic). Running question: Obavijesti writes a notification for "tema 12 potvrđena" and crashes before acknowledging; the broker redelivers and the team gets two e-mails. Vote: A broker with exactly-once delivery / B consumer remembers processed event IDs / C ack before processing. Broker → queue vs pub-sub → ack and redelivery → ack before or after processing → idempotent consumer → simulator 1 → poison message and DLQ → broadcast ordering → causal hold-back → event log → partitions and consumer groups → backpressure → simulator 2 → pair exercise → gossip → back to the vote → anti-patterns → recap → design challenge (50 000 students, partition key; leads to 11) → project application.

## Timed outline

Timings include explanation and student participation. `timing.json` is the machine-readable plan. This is a plan, not a classroom rehearsal.

| Slide | Minutes | Topic |
| --- | --- | --- |
| 1 | 0–0:30 | Poruke i tokovi događaja |
| 2 | 0:30–1 | Evidencija prisutnosti (zajednički slajd) |
| 3 | 1–3:30 | Zadatak: obavijesti svima |
| 4 | 3:30–5:30 | Dvije iste e-poruke |
| 5 | 5:30–6:30 | Što trebamo znati da bismo odlučili? |
| 6 | 6:30–9:30 | Posrednik poruka |
| 7 | 9:30–12:30 | Red i objavi-pretplati |
| 8 | 12:30–15:30 | Potvrda primitka i ponovna isporuka |
| 9 | 15:30–18:30 | Potvrditi prije ili poslije obrade? |
| 10 | 18:30–22 | Idempotentni potrošač |
| 11 | 22–26 | Simulator: potvrde i rušenja |
| 12 | 26–28 | Otrovna poruka |
| 13 | 28–31 | Kojim redom stižu poruke? |
| 14 | 31–34 | Uzročna isporuka zadržava poruku |
| 15 | 34–37 | Zapisnik događaja |
| 16 | 37–39:30 | Particije i grupa potrošača |
| 17 | 39:30–42 | Povratni pritisak |
| 18 | 42–46 | Simulator: particije i grupa potrošača |
| 19 | 46–50 | Vježba: red, zapisnik i jamstvo |
| 20 | 50–52 | Bez posrednika: tračanje |
| 21 | 52–54 | Natrag na početak: dvije iste e-poruke |
| 22 | 54–55 | 🔥 Kako napraviti loš sustav poruka |
| 23 | 55–56:30 | Sažetak |
| 24 | 56:30–59 | Osmislite sljedeći korak: 50 000 studenata |
| 25 | 59–60 | Za vaš projekt: poruke |

## Language workflow

Croatian is written first (`slides.hr.qmd`, `*.hr.svg/pdf`, Croatian strings in `delivery.js` and `stream.js`). After lecturer review, write `chapter.hr.qmd`, then translate into `chapter.qmd` and `slides.qmd`, produce English diagram variants from `assets/draw_diagrams.py` and add English strings to the simulators.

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

2026-12-10 — Croatian slide draft: 23 content slides plus title and the shared attendance slide (25 total, 60 minutes), Definitions 10.1–10.5, five original diagrams (`draw_diagrams.py`), two interactive simulators (`delivery.js`: ack before/after processing, crash rate, idempotent consumer, seeded crash sequences; `stream.js`: partitions, consumers in a group, key by team or random, producer rate, lag and per-team order violations). Croatian HTML built; browser check passed on all 25 slides; both simulators driven headlessly without script errors. Open points for the lecturer:

- Broadcast ordering (legacy RS-04) is taught here as one definition slide plus the causal hold-back figure; the broadcast algorithms themselves are not covered.
- Gossip gets one slide; it could move to the notes if time is short (not shortened, only flagged).
- The idempotent-consumer code is illustrative (psycopg style).
- With a random key and no lag, `stream.js` shows almost no order violations; they appear under load (14 events/s). The speaker notes say so.
