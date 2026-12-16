# Sources and provenance

All diagrams and the simulator are original (see `illustrations.md`). The portal scenario (submission database, deadline 23:59) continues Lectures 04–06.

## Checked claims (2026-12-09)

| Claim (slide) | Source | Supporting text |
| --- | --- | --- |
| Manual failover is slow for unplanned outages; consensus automates leader change (6) | Kleppmann, *Distributed Systems* lecture notes, Cambridge 2021/22, §6.1 (CC BY-SA), local copy `references/legacy/extracted/dist-sys-notes` | "can we automatically transfer the leadership … this is exactly what consensus algorithms do" |
| Consensus formulation; equivalence with total order broadcast; Paxos, Multi-Paxos, Raft, Zab (7, 8) | Kleppmann §6.1 | "several nodes want to come to agreement about a value" |
| System model (partially synchronous, crash-recovery, fair-loss); FLP; safety independent of timing, liveness depends on clocks (9) | Kleppmann §6.1; [Raft](https://raft.github.io/raft.pdf) §1, §5.6 | "They do not depend on timing to ensure the consistency"; "broadcastTime ≪ electionTimeout ≪ MTBF" |
| Three states; followers redirect clients; stale term rejected, higher term → follower (10, 11) | Raft §5.1, Figure 4 | "If a server receives a request with a stale term number, it rejects the request." |
| Election Safety; one vote per term, first-come-first-served; randomized timeouts 150–300 ms (11) | Raft Figure 3, §5.2 | "at most one leader can be elected in a given term"; "chosen randomly from a fixed interval (e.g., 150–300ms)" |
| Majority overlap; five servers tolerate two failures (12) | Raft §1; Kleppmann §6.1 | "a typical cluster of five servers can tolerate the failure of any two servers" |
| Unique leader per term, not in real time; leader checks with a quorum per decision (13) | Kleppmann §6.1, slides 109–110 | "Cannot prevent having multiple leaders from different terms." |
| Committed once on a majority; only current-term entries committed by counting replicas (15) | Raft §5.3, §5.4.2 | "Raft never commits log entries from previous terms by counting replicas." |
| Election restriction: last-entry term, then length (16, 17) | Raft §5.4.1 | "the voter denies its vote if its own log is more up-to-date than that of the candidate" |
| Read-only requests: no-op at term start; leader checks it has not been deposed (18) | Raft §8 | "a leader must check whether it has been deposed before processing a read-only request" |
| etcd operations linearizable by default; `serializable` may be stale (18 notes) | [etcd API guarantees](https://etcd.io/docs/v3.5/learning/api_guarantees/) | "which may access stale data with respect to quorum" |
| etcd uses Raft; odd number of members; 3 tolerate 1, 5 tolerate 2; even adds nothing (12, 19) | [etcd FAQ](https://etcd.io/docs/v3.5/faq/) | "Adding a member to bring the size of cluster up to an even number doesn't buy additional fault tolerance." |
| Kubernetes keeps all API server data in etcd (19) | [Kubernetes components](https://kubernetes.io/docs/concepts/overview/components/) | "Consistent and highly-available key value store for all API server data." |
| Consul implements Raft; 3 servers tolerate 1, 5 tolerate 2 (19) | [Consul consensus](https://developer.hashicorp.com/consul/docs/architecture/consensus) | "Raft is a consensus algorithm that Consul implements" |
| Fencing token: increasing number per lock grant; storage rejects older tokens; GC pause past lease expiry (20) | [Kleppmann, How to do distributed locking (2016)](https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html) | "rejecting any writes on which the token has gone backwards" |
| Client serial numbers prevent re-execution (24 notes) | Raft §8 | "If it receives a command whose serial number has already been executed, it responds immediately without re-executing the request." |

## Not verified in this session

- ZooKeeper documentation (the Internals page returned 404); Zab is cited via Kleppmann only.
- Older Kafka versions using ZooKeeper (spoken remark in notes).
- etcd lock revision as a fencing token (speaker note).
- Fischer, Lynch, Paterson (1985), cited via Kleppmann.

## Legacy material candidates

RS-06-to-be-finished.pdf pp. 2–5 (fault-tolerant total order broadcast, consensus vs TOB, algorithms); dist-sys-notes.pdf pp. 56–65. Used as a topic checklist. The legacy 2PC slides belong to Lecture 09.

See the [legacy inventory and review notes](../../references/legacy/README.md).
