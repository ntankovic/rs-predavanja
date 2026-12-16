# Sources and provenance

All diagrams and simulators are original (see `illustrations.md`). The portal scenario (topic registration, services Teme and Timovi) continues Lectures 01–08.

## Checked claims (2026-12-09)

| Claim (slide) | Source | Supporting text |
| --- | --- | --- |
| Distributed transaction; atomicity across nodes; atomic commitment problem (6, 7) | Kleppmann, *Distributed Systems* lecture notes, Cambridge 2021/22, §7.1 (CC BY-SA), local copy `references/legacy/extracted/dist-sys-notes` | "either all nodes must commit the transaction … or all nodes must abort" |
| Atomic commit vs consensus table (8) | Kleppmann §7.1, slide 123 | "Must abort if a participating node crashes" |
| 2PC: prepare, votes, decision; replica writes updates to disk and holds locks before ok; 2PC ≠ 2PL (9) | Kleppmann §7.1 | "the replica must write all of the transaction’s updates to disk and check any integrity constraints before replying ok" |
| Coordinator crash, in-doubt transactions block; Paxos Commit (10) | Kleppmann §7.1, slides 125–127 | "Any in-doubt transactions must wait until the coordinator recovers" |
| PREPARE TRANSACTION: state on disk, not tied to session, for external transaction managers, keeps locks, unwise to leave prepared long; keep disabled with max_prepared_transactions = 0 if unused (11) | [PostgreSQL, PREPARE TRANSACTION](https://www.postgresql.org/docs/current/sql-prepare-transaction.html) | "is not intended for use in applications or interactive sessions" |
| Saga: sequence of transactions; each Ti has compensating Ci; all complete or compensations amend partial execution; compensation semantic, not exact state (13, 14) | [Garcia-Molina & Salem, Sagas, SIGMOD 1987](https://www.cs.cornell.edu/andru/cs711/2002fa/reading/sagas.pdf) | "undoes, from a semantic point of view, any of the actions performed by Ti, but does not necessarily return the database to the state" |
| Saga between services; choreography and orchestration; no automatic rollback; lack of isolation and countermeasures (13, 15, 16) | [Richardson, Saga](https://microservices.io/patterns/data/saga.html) | "Orchestration - an orchestrator (object) tells the participants what local transactions to execute" |
| Compensation not always reverse order; idempotent steps; some operations cannot be undone (14) | [Microsoft, Compensating Transaction pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction) | "design each step as an idempotent command" |
| Durable workflows: state recreated after a crash by replaying event history (19) | [Temporal, Workflows](https://docs.temporal.io/workflows) | "If the application itself crashes, Temporal will automatically recreate its pre-failure state" |

## Not verified in this session

- "Semantic lock" as a named countermeasure: microservices.io says countermeasures are needed but the saga page read here does not list them by name (the term comes from Richardson's book).
- Paxos Commit (Gray and Lamport 2006), cited via Kleppmann.

## Legacy material candidates

RS-06-to-be-finished.pdf pp. 6–7 (2PC flow) used as a topic checklist; its claim that 2PC is a primitive of every consensus algorithm is not followed. dist-sys-notes.pdf pp. 66–68 used.

See the [legacy inventory and review notes](../../references/legacy/README.md).
