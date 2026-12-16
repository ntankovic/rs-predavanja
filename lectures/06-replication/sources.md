# Sources and provenance

All diagrams and simulators are original (see `illustrations.md`). The portal scenario (studentica, predaja v1/v2) continues Lectures 04–05.

## Checked claims (2026-12-09)

| Claim (slide) | Source | Supporting text |
| --- | --- | --- |
| Replication definitions, p = 0.01 table, n = 100 → 6 · 10⁻⁷⁴ (6, 7) | Kleppmann, *Distributed Systems* lecture notes, Cambridge 2021/22, §5 (CC BY-SA), local copy `references/legacy/extracted/dist-sys-notes` | "Example with p = 0.01" table |
| Quorum w + r > n; read repair; quorum reads/writes not linearizable (16, 17) | Kleppmann §5.2, §7.2 | "Not linearizable, despite quorum reads/writes" |
| Linearizability definition (15) | Kleppmann §7.2 | — |
| Eventual consistency definition; CAP "pick 2 out of 3" misleading (18) | Kleppmann §7.3; Vogels 2008 | "if no new updates are made to the object, eventually all accesses will return the last updated value" |
| Session consistency = read-your-writes during a session (12) | [Vogels, Eventually Consistent (2008)](https://www.allthingsdistributed.com/2008/12/eventually_consistent.html) | "As long as the session exists, the system guarantees read-your-writes consistency." |
| Streaming replication asynchronous by default; sync commit waits; commits may never complete if a sync standby crashes; several candidates in `synchronous_standby_names` (8, 9, 21) | [PostgreSQL, Log-Shipping Standby Servers](https://www.postgresql.org/docs/current/warm-standby.html) | "Streaming replication is asynchronous by default"; "may never be completed if any one of the synchronous standbys should crash" |
| Standby read-only; data arrives with delay; "eventually consistent" with primary (8, 10) | [PostgreSQL, Hot Standby](https://www.postgresql.org/docs/current/hot-standby.html) | "We say that data on the standby is eventually consistent with the primary." |
| `synchronous_commit` `on` = flushed, `remote_apply` = applied and visible to queries (9, 13, 20) | [PostgreSQL, WAL configuration](https://www.postgresql.org/docs/current/runtime-config-wal.html) | "applied it, so that it has become visible to queries on the standby(s)" |
| `pg_current_wal_lsn`, `pg_last_wal_replay_lsn` (13) | [PostgreSQL, System Administration Functions](https://www.postgresql.org/docs/current/functions-admin.html) | "Returns the last write-ahead log location that has been replayed during recovery." |
| Cassandra ONE / QUORUM / ALL; writes always sent to all replicas; W + R > RF (16) | [Cassandra, Dynamo](https://cassandra.apache.org/doc/stable/cassandra/architecture/dynamo.html) | "Write operations are always sent to all replicas, regardless of consistency level." |

## Not re-read in this session

- Terry, Demers, Petersen, Spreitzer, Theimer, Welch: *Session Guarantees for Weakly Consistent Replicated Data*, PDIS 1994 (four session guarantees, slide 12 notes).

## Legacy material candidates

RS-05-to-be-finished.pdf pp. 4–30 (page numbers are PDF pages); used only as a topic checklist.

See the [legacy inventory and review notes](../../references/legacy/README.md).
