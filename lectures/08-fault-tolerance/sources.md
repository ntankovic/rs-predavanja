# Sources and provenance

All diagrams and simulators are original (see `illustrations.md`). The portal scenario continues Lectures 01–07.

## Checked claims (2026-12-09)

| Claim (slide) | Source | Supporting text |
| --- | --- | --- |
| Fault tolerance, SPOF; tolerance relative to a number of faults (6) | Kleppmann, *Distributed Systems* lecture notes, Cambridge 2021/22, §2.4 (CC BY-SA), local copy `references/legacy/extracted/dist-sys-notes` | "Such a component is called a single point of failure (SPOF)" |
| Availability = fraction of time functioning correctly; nines table; SLO and SLA (7) | Kleppmann §2.4, slide 38 | "“Four nines” = 99.99% up = down 53 minutes/year" |
| SLI, SLO, SLA definitions (7) | [Google SRE, ch. 4](https://sre.google/sre-book/service-level-objectives/) | "a target value or range of values for a service level that is measured by an SLI" |
| Error budget; releases halted when spent (7 notes) | [Google SRE, ch. 3](https://sre.google/sre-book/embracing-risk/) | "releases are temporarily halted while additional resources are invested in system testing" |
| Recovery-time arithmetic (8) | Own calculation | 1 − 30/43 200 ≈ 99.93 % etc. |
| Failure detector; perfect only in synchronous crash-stop; eventually perfect in partially synchronous (9) | Kleppmann §2.4, slides 40–41 | "in a partially synchronous system, a perfect failure detector does not exist" |
| WAL: data files written only after the log is flushed; REDO after a crash (11) | [PostgreSQL, WAL introduction](https://www.postgresql.org/docs/current/wal-intro.html) | "after WAL records describing the changes have been flushed to permanent storage" |
| Transactional outbox; relay; may publish more than once; idempotent consumer (13) | [Richardson, Transactional outbox](https://microservices.io/patterns/data/transactional-outbox.html) | "a message consumer must be idempotent" |
| SQS visibility timeout, default 30 s, reappears if not deleted, at-least-once (14) | [AWS SQS visibility timeout](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html) | "If you don't delete it before the timeout expires, the message becomes visible again" |
| Liveness → restart; readiness → removed from Service endpoints; startup gates others (17) | [Kubernetes probes](https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/) | Read via a summary of the page (fetch truncated); see notes |
| Circuit breaker: wraps call, trips after threshold, errors without calling, half-open trial (18, 19) | [Fowler, CircuitBreaker](https://martinfowler.com/bliki/CircuitBreaker.html) | "all further calls to the circuit breaker return with an error, without the protected call being made at all" |
| Chaos Monkey randomly terminates instances in production (21) | [Netflix Chaos Monkey](https://github.com/Netflix/chaosmonkey) | "randomly terminates virtual machine instances and containers" |
| Client serial numbers in Raft (3) | [Raft §8](https://raft.github.io/raft.pdf) | "responds immediately without re-executing the request" |

## Not verified in this session

- Liveness probes should not check external dependencies (common practice, stated as such in the notes).
- `fsync` semantics are described generally, not quoted from a manual page.
- Time-based availability formula on the Google SRE page (image only); the slide uses Kleppmann's wording.

## Legacy material candidates

RS-02-RPC-Models.pdf pp. 47–52 (availability, SLO/SLA, fault vs failure, failure detection) used as a topic checklist; RS-05-to-be-finished.pdf pp. 19–25 (fault probabilities, quorums, read repair) covered in Lecture 06.

See the [legacy inventory and review notes](../../references/legacy/README.md).
