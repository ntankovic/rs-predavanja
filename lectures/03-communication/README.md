# Komunikacija i udaljeni pozivi

- Number: 03
- Topic: Communication and remote calls
- Owner: coordinating agent
- Status: drafting (full Croatian draft, 2026-11-09)
- Authoring language: Croatian
- Croatian content review: pending lecturer review
- English translation review: not started (`chapter.qmd` and `slides.qmd` are still the old English build samples)
- Croatian revision translated: not yet recorded
- Terminology: consult `../../references/terminology.md`; new provisional terms recorded there
- Intended duration: 60 minutes, including discussion and recap
- Prerequisites and earlier lecture dependencies: Lecture 01 (timeout, retry, Histories A–C, invariant, idempotency from Web Apps, promised Idempotency-Key), Lecture 02 (service boundary, check as a separate service, sync vs async, chain of calls, "notifications" closing challenge)
- Learning outcomes: see `chapter.hr.qmd`; the COURSE.md outcome "explain why retrying a remote request can duplicate an effect" is outcome 5.
- Scope and exclusions: request–response, RPC (stubs, marshalling, location transparency), gRPC and Protocol Buffers, JSON vs Protobuf, compatible contract changes, deadlines and deadline propagation, retry semantics, retry amplification, gRPC retry policy, idempotency, idempotency keys, atomic key + effect. Deferred: service discovery (04), backoff/jitter and failure detection (08), cross-service transactions and outbox (09), queues (10). Latency/bandwidth from the legacy RS-02 pp. 4–10 is not repeated (covered in Lectures 01 and 02).

## Story

Opens with the Lecture 02 closing challenge (notification sent twice). Running question: the portal calls `SnimiPredaju` on the submission service to record a submission, gets no reply within 2 s; may it call again? A duplicate is a second record of the same submission (Lecture 01 invariant). (vote A/B/C). Concepts follow the question: recap from 01 (request–response, three outcomes of a timeout) → RPC and stubs → serialization: why, how, Python/JSON example (Definition 3.3) → serialization simulator (JSON vs Protobuf bytes, with/without contract) → gRPC contract and Python client → serialization formats (JSON 79 B vs Protobuf 30 B, measured) → why not pickle (security; three separate versions: sender, format, receiver; backward/forward compatibility) → compatible contract changes → deadlines in gRPC (with a measured experiment) → choosing and propagating deadlines → retry semantics → multiplied retries → gRPC retry policy → idempotency → idempotency key → atomic key and effect → simulator → back to the vote → anti-patterns → recap → design challenge (two devices; email before saving).

## Timed outline

Timings include explanation and student participation. Total: 65 minutes (over the 60-minute target; see review notes). `timing.json` is the machine-readable plan. This is a plan, not a classroom rehearsal.

| Slide | Minutes | Topic |
| --- | --- | --- |
| 1 | 0–0:30 | Komunikacija i udaljeni pozivi |
| 2 | 0:30–1 | Evidencija prisutnosti (zajednički slajd) |
| 3 | 1–4 | Zadatak: obavijest poslana dvaput |
| 4 | 4–6 | Snimanje predaje ne odgovara |
| 5 | 6–7 | Što trebamo znati da bismo odlučili? |
| 6 | 7–9 | Što već znamo iz 01 |
| 7 | 9–11 | RPC: udaljeni poziv koji izgleda lokalno |
| 8 | 11–13 | Serijalizacija: od objekta do bajtova |
| 9 | 13–16 | Simulator: serijalizacija |
| 10 | 16–19 | Tijek jednog RPC poziva |
| 11 | 19–21 | gRPC: ugovor u datoteci `.proto` |
| 12 | 21–23 | Poziv iz Pythona |
| 13 | 23–25 | Serijalizacija: JSON i Protocol Buffers |
| 14 | 25–28 | Zašto ne `pickle`? |
| 15 | 28–31 | Promjena ugovora bez rušenja klijenata |
| 16 | 31–33 | Rok u gRPC-u |
| 17 | 33–36 | Kako odabrati rok i prenijeti ga lancem |
| 18 | 36–39 | Semantike ponovnih pokušaja |
| 19 | 39–41 | Ponovni pokušaji se množe |
| 20 | 41–43 | Ponovni pokušaj u gRPC-u |
| 21 | 43–46 | Idempotentnost |
| 22 | 46–49 | Ključ idempotentnosti |
| 23 | 49–52 | Ključ i učinak u jednoj transakciji |
| 24 | 52–57 | Simulator: ponovni pokušaj i ključ |
| 25 | 57–59 | Natrag na početak: smije li portal ponoviti poziv? |
| 26 | 59–60 | 🔥 Kako napraviti loš udaljeni poziv |
| 27 | 60–62 | Sažetak |
| 28 | 62–65 | Osmislite sljedeći korak: dva uređaja i e-pošta |

## Language workflow

Croatian is written first (`chapter.hr.qmd`, `slides.hr.qmd`, `*.hr.svg/pdf`, Croatian strings in `rpc-retry.js`). After lecturer review, translate into `chapter.qmd` and `slides.qmd`, produce English diagram variants from `assets/draw_diagrams.py` and add English strings to the simulator.

## Review checklist

- [x] Learning outcomes are covered by the chapter and slides.
- [x] Chapter is understandable without the slides.
- [x] Technical claims, examples, and sources have been checked (see `sources.md`; two classic papers cited only via Kleppmann).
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

2026-11-09 — Full Croatian draft: chapter (Definitions 3.1–3.6, four original diagrams, six exercises with suggested reasoning), 25 content slides plus title and the shared attendance slide (27 total, 60 minutes), interactive retry simulator (`assets/rpc-retry.js`) and a runnable gRPC demo (`assets/kod/`). Code was executed with grpcio 1.63 / protobuf (Python): message sizes, DEADLINE_EXCEEDED while the server still scheduled the check, idempotent retry returning the same job, and acceptance of the retry service config. Croatian HTML and PDF built; browser check passed on all 27 slides; key slides and chapter pages visually checked. Open points for the lecturer:

- Running example (lecturer, 2026-11-09): recording a submission, `SnimiPredaju` (portal → submission service); the simulator shows the submissions table with a visible duplicate row. Simulator defaults: no retries, no fault (lecturer).
- Retry semantics are framed as guarantees on the number of executions; at-most-once may use retries with server-side duplicate detection (RFC 5531 xid), so exactly-once effect = at-least-once + at-most-once (lecturer question, 2026-11-09).
- Code language: Python for gRPC, JavaScript `fetch` for the browser. Confirm, or switch to the language students use in the project.
- Waldo et al. (1994) and Birrell & Nelson (1984) could not be fetched; Waldo is mentioned only "as cited by Kleppmann", Birrell & Nelson is not cited.
- The IETF Idempotency-Key header is an Internet-Draft (-08), not an RFC; the text says so.

2026-12-07 — Lecturer request: less repetition of Lecture 01. Slides "Lokalni i udaljeni poziv", "Zahtjev–odgovor: tri ishoda" and "Istek čekanja ne kaže što se dogodilo" merged into "Što već znamo iz 01" (keeps Definition 3.1). New slide "Zašto ne `pickle`?" and chapter subsection: language-native serialization is unsafe (Python, Java docs) and couples sender and receiver to the same class/package version (scikit-learn, serialVersionUID); separate sender, format and receiver versions and state backward/forward compatibility explicitly (lecturer's framing). Sources [14]–[16] added. Still 60 minutes (26 slides). The chapter keeps its fuller local-vs-remote section. English deck/chapter not updated (still old samples).

2026-12-07 — Lecturer request: new slide "Serijalizacija: od objekta do bajtova" before "Tijek jednog RPC poziva" (why bytes, how, tested Python/JSON example); Definition 3.3 moved there from the formats slide. Chapter: matching subsection in the RPC section; former "Serijalizacija" section renamed "Formati serijalizacije". Plan is now 62 minutes (lecturer decides what to tighten).

2026-12-07 — Lecturer request: slide "Simulator: serijalizacija" after the serialization slide (`assets/serialization-sim.js`): editable fields of ZahtjevPredaje, toggle human-readable JSON / machine Protocol Buffers, bytes on the wire (hex + character, field colours, tag/length bytes marked), receiver view with/without the .proto contract, proto3 default values omitted. Default output verified against the measured 79 B / 30 B and the measured Protobuf hex. Plan is now 65 minutes.

2026-12-07 — Lecturer: students will ask how rows 1 and 3 of "Semantike ponovnih pokušaja" differ. Table now has separate Client / Server / Effect columns; added the explanation that the client makes the difference (may give up vs. retries until confirmed), in slide, notes and chapter. Timing unchanged.
