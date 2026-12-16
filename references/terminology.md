# Croatian–English terminology dictionary

Consult this file before writing or translating any lecture. Croatian is the authoring language; English is the reviewed translation.

**Lecture 01 synchronization exception (2026-09-19):** the lecturer selected the current English deck as the anchor. Synchronize Croatian slides from it, including examples, diagrams, reveals and concise bullet speaker notes. Introduce Croatian technical terms with the English term in parentheses. This direction does not approve the proposed Croatian translations.

## Rules

- Lecturer choices take precedence over suggested translations. Record each choice immediately and apply it across lectures, including headings, captions, diagrams, exercises, and speaker notes.
- Status is `provisional` or `approved`. Never label an agent suggestion as lecturer-approved.
- Record a term's meaning and context: one word may require different translations in different contexts. Use natural Croatian inflections and English grammar.
- Keep rejected alternatives and the reason for a decision so they are not suggested again. Record revisions in the decision log and identify existing lectures requiring updates.
- When a term is unresolved, use a clearly recorded provisional choice and flag it for translation review.

## Technical terms

Lecturer-approved choices and provisional suggestions are tracked separately below.

| Croatian term | Preferred English | Meaning / context | Avoid | Status | Decision date / source |
| --- | --- | --- | --- | --- | --- |
| procjena arhitekture | architecture review | Evaluating system structure, decisions and guarantees; Lecture 00 course overview. | pregled dizajna (ambiguous here) | approved (Croatian); provisional (English) | 2026-09-18, lecturer approved revised row |
| jamstvo | guarantee | What a system can promise under stated assumptions. | | approved (Croatian); provisional (English) | 2026-09-18, lecturer approved revised row |
| proces | process | Lecture 00 data-analysis diagram labels: Proces 1/2. Croatian label approved; English equivalent pending review. | radnik (in this diagram) | approved (Croatian); provisional (English) | 2026-09-17, lecturer request |
| nazivlje | naming | Lecture 04 topic: names, addresses, identifiers and their resolution. Lecturer choice (2026-11-10); rejected „imenovanje”. Use „ime” for a single name. | approved (Croatian); provisional (English) | 2026-11-10, lecturer |
| ispad | failure | Failure of a participant or service; use across lectures. | otkaz | approved | 2026-09-17, lecturer correction: Otkaz > Ispad |
| konkurentnost | concurrency | Overlapping work; distinct from parallelism. | | provisional | 2026-09-17, initial Croatian Lecture 00 draft |
| zajedničko stanje | shared state | State shared by system participants. | | provisional | 2026-09-17, initial Croatian Lecture 00 draft |
| usluga | service | Service boundaries and existing Croatian diagram labels. | | provisional | 2026-09-17, initial Croatian Lecture 00 draft |
| istek vremena čekanja | timeout | Waiting ends without a confirmed outcome. | | provisional | 2026-09-17, initial Croatian Lecture 00 draft |
| kompromis | tradeoff | Consequences accepted when choosing among alternatives. | | provisional | 2026-09-17, initial Croatian Lecture 00 draft |
| skup dretvi / procesa | thread / process pool | Programming preparation checklist. | | provisional | 2026-09-17, initial Croatian Lecture 00 draft |
| sažeti zapisi kolekcija | comprehensions | Python syntax; retain the English term in parentheses for review. | | provisional | 2026-09-17, initial Croatian Lecture 00 draft |

## Lecture 02 provisional terms (2026-10-27)

Agent suggestions from the Croatian Lecture 02 draft; none is lecturer-approved.

| Croatian term | English term | Context | Status |
| --- | --- | --- | --- |
| arhitektura raspodijeljenog sustava | system architecture | Definition 2.1: components, responsibilities, connections and placement | provisional |
| klijent–poslužitelj | client–server | Definition 2.2; roles, not machine types | provisional |
| granica usluge | service boundary | Definition 2.4 | provisional |
| granica razmještaja | deployment boundary | Definition 2.6: process, container, host, data centre | provisional |
| smještaj | placement / deployment | Physical placement of components on machines and processes | provisional |
| vertikalna / horizontalna raspodjela | vertical / horizontal distribution | By function vs replicas of the same function (van Steen & Tanenbaum) | provisional |
| replika | replica | Copy of a service or data; Lecture 02 introduces service replicas | provisional |
| raspoređivač opterećenja | load balancer | Keep English in parentheses on first use | provisional |
| afinitet sesije | sticky sessions / session affinity | Load balancer sends one user's requests to the same replica; Lecture 02 | provisional |
| monolit / raspodijeljeni monolit | monolith / distributed monolith | Single process and release; services that must be released together or share one database | provisional |
| razgovorljivo sučelje | chatty interface | Many small calls for one user action | provisional |
| P2P sustav, sudionik | peer-to-peer system, peer | Definition 2.5; „sudionik” for peer | provisional |
| izmjena sudionika | churn | Peers joining and leaving | provisional |
| dio (datoteke) | piece | BitTorrent piece | provisional |
| upravitelj klastera | cluster manager | Spark; driver and executor kept in English | provisional |
| dvoslojni / troslojni smještaj | two-tier / three-tier | Placement of UI, logic and data | provisional |

## Lecture 03 provisional terms (2026-11-09)

Agent suggestions from the Croatian Lecture 03 draft; none is lecturer-approved.

| Croatian term | English term | Context | Status |
| --- | --- | --- | --- |
| zahtjev–odgovor | request–response | Definition 3.1 | provisional |
| poziv udaljene procedure (RPC) | remote procedure call (RPC) | Definition 3.2 | provisional |
| stub | stub | Kept in English; explained as "lokalna funkcija s istim potpisom kao udaljena" | provisional |
| lokacijska transparentnost | location transparency | System hides where a resource is located | provisional |
| jezik za opis sučelja (IDL) | interface definition language (IDL) | `.proto` in gRPC | provisional |
| ugovor (sučelja) | (API) contract | Shared interface description between services | provisional |
| serijalizacija / deserijalizacija | serialization (marshalling) / deserialization | Definition 3.3 | provisional |
| broj polja | field number | Protocol Buffers; never changed or reused; removed numbers reserved | provisional |
| nepoznato polje | unknown field | Preserved by proto3 parsers | provisional |
| rok | deadline | Definition 3.4: a moment; distinct from „istek vremena čekanja” (duration) | provisional |
| prijenos roka | deadline propagation | Same absolute deadline through a call tree | provisional |
| najviše jednom / barem jednom / učinak točno jednom | at-most-once / at-least-once / exactly-once | Retry semantics; „učinak” stresses effect, not delivery | provisional |
| politika ponovnih pokušaja | retry policy | gRPC service config | provisional |
| idempotentnost, idempotentan | idempotency, idempotent | Definition 3.5 | provisional |
| ključ idempotentnosti | idempotency key | Definition 3.6; `Idempotency-Key` header (IETF draft) | provisional |
| sigurna metoda | safe method | RFC 9110: essentially read-only | provisional |
| kompatibilnost unatrag | backward compatibility | Lecture 03: new code reads messages written by old code | provisional |
| kompatibilnost unaprijed | forward compatibility | Lecture 03: old code reads messages written by new code | provisional |
| verzija formata (ugovora) | format (contract) version | Lecture 03: versioned separately from sender and receiver (lecturer idea, 2026-12-07) | provisional |

## Lecture 04 provisional terms (2026-11-09)

Agent suggestions from the Croatian Lecture 04 draft; none is lecturer-approved.

| Croatian term | English term | Context | Status |
| --- | --- | --- | --- |
| ime / adresa / identifikator | name / address / identifier | Definition 4.1 | provisional |
| razrješavanje imena | name resolution | Definition 4.2 | provisional |
| poslužitelj imena / resolver | name server / resolver | DNS roles (RFC 1034); "resolver" kept in English | provisional |
| predmemorija, predmemorirati | cache, to cache | DNS and client caches | provisional |
| TTL (vrijeme valjanosti zapisa) | TTL (time to live) | Definition 4.3: DNS record cache lifetime; kept as TTL; also used for lease TTL | provisional |
| negativno predmemoriranje | negative caching | RFC 2308 | provisional |
| otkrivanje usluga | service discovery | Definition 4.4 | provisional |
| registar usluga | service registry | List of live instances per service name | provisional |
| otkrivanje na klijentu / preko usmjernika | client-side / server-side discovery | Richardson's patterns; „usmjernik” for router/load balancer | provisional |
| samoregistracija / registracija treće strane | self-registration / third-party registration | Richardson's patterns | provisional |
| provjera zdravlja | health check | Registrar checks instances | provisional |
| najam, obnova najma | lease, lease renewal (keep-alive) | Definition 4.5; etcd LeaseKeepAlive | provisional |
| slika / kontejner | image / container | Docker: read-only template / runnable instance of an image | provisional |
| registar slika | image registry | Stores images (e.g. Docker Hub); distinct from „registar usluga” (service registry) | provisional |
| željeno stanje | desired state | Docker Swarm: what we asked for (e.g. 3 containers of a service); the manager reconciles actual to desired | provisional |
| upravitelj / radni čvor / zadatak | manager / worker node / task | Docker Swarm roles; a task is one container | provisional |
| lažno uklanjanje | false removal | Live but paused instance removed after lease expiry | provisional |

## Lecture 05 provisional terms (2026-12-09)

Agent suggestions from the Croatian Lecture 05 slide draft; none is lecturer-approved.

| Croatian term | English term | Context | Status |
| --- | --- | --- | --- |
| fizički sat / logički sat | physical clock / logical clock | Counts seconds / counts events | provisional |
| pomak sata | clock drift | Definition 5.1: rate at which a clock runs fast or slow; ppm | provisional |
| odstupanje satova | clock skew | Definition 5.1: difference between two clocks at one moment; also NTP offset θ | provisional |
| prijestupna sekunda, razmazivanje | leap second, smearing | UTC corrections; Google 24-hour linear smear | provisional |
| postupno usklađivanje / skok sata | slew / step | NTP clock correction; English kept in parentheses | provisional |
| sat stvarnog vremena | time-of-day clock (wall clock) | `time.time()`; can jump | provisional |
| monotoni sat | monotonic clock | `time.monotonic()`; only differences on one machine | provisional |
| vremenska oznaka | timestamp | Physical, Lamport or vector | provisional |
| pobjeđuje zadnji upis (LWW) | last write wins (LWW) | Cassandra conflict resolution | provisional |
| dogodilo se prije (a → b) | happens-before | Definition 5.2 | provisional |
| konkurentni događaji (a ∥ b) | concurrent events | Definition 5.3; consistent with „konkurentnost” (concurrency) | provisional |
| uzročnost, uzročni poredak | causality, causal order | Potential causality via message chains | provisional |
| Lamportov sat | Lamport clock | Definition 5.4 | provisional |
| vektorski sat | vector clock | Definition 5.5 | provisional |
| prostorno-vremenski dijagram | space-time diagram | Event lanes with messages | provisional |

## Lecture 06 provisional terms (2026-12-09)

Agent suggestions from the Croatian Lecture 06 slide draft; none is lecturer-approved.

| Croatian term | English term | Context | Status |
| --- | --- | --- | --- |
| replikacija, replika | replication, replica | Definition 6.1 | provisional |
| replikacija s vođom; vođa, sljedbenik | leader-based replication; leader, follower | Definition 6.2; PostgreSQL primary/standby | provisional |
| dnevnik promjena (WAL) | write-ahead log (WAL) | Leader ships the log to followers | provisional |
| sinkrona / asinkrona replikacija | synchronous / asynchronous replication | When the leader confirms a write | provisional |
| zaostajanje replikacije | replication lag | Definition 6.3 | provisional |
| zastarjelo čitanje | stale read | Definition 6.3 | provisional |
| čitaj vlastite upise | read-your-writes | Definition 6.4 | provisional |
| monotona čitanja | monotonic reads | Definition 6.4 | provisional |
| jamstva čitanja / jamstva sesije | read guarantees / session guarantees | Terry et al. 1994 | provisional |
| linearizabilnost, linearizabilan | linearizability, linearizable | Definition 6.5; not serializability (09) | provisional |
| kvorum (čitanja, upisa) | (read, write) quorum | Definition 6.6; w + r > n | provisional |
| anti-entropija | anti-entropy | Background repair between replicas | provisional |
| konačna konzistentnost | eventual consistency | Definition 6.7 | provisional |
| mrežna particija | network partition | CAP choice during a partition | provisional |

## Lecture 07 provisional terms (2026-12-09)

Agent suggestions from the Croatian Lecture 07 slide draft; none is lecturer-approved.

| Croatian term | English term | Context | Status |
| --- | --- | --- | --- |
| konsenzus | consensus | Definition 7.1 | provisional |
| ručna zamjena vođe | (manual) failover | Human promotes a follower | provisional |
| replicirani dnevnik | replicated log (state machine replication) | Definition 7.2 | provisional |
| totalno uređeno odašiljanje | total order broadcast | Equivalent to consensus; detail in 10 | provisional |
| mandat | term (Raft) | Definition 7.3 | provisional |
| kandidat | candidate | Raft role | provisional |
| izbor vođe | leader election | Raft §5.2 | provisional |
| istek izbora / otkucaj | election timeout / heartbeat | Raft timing | provisional |
| dva vođe (split brain) | split brain | English kept in parentheses | provisional |
| potvrđen unos | committed entry | Definition 7.4 | provisional |
| ograničenje glasanja | election restriction | Raft §5.4.1 | provisional |
| token ograde | fencing token | Kleppmann 2016; ties to lease (04) | provisional |
| bizantski konsenzus | Byzantine consensus | Mentioned only | provisional |

## Lecture 08 provisional terms (2026-12-09)

Agent suggestions from the Croatian Lecture 08 slide draft; none is lecturer-approved. „Ispad” = failure follows the approved entry above.

| Croatian term | English term | Context | Status |
| --- | --- | --- | --- |
| kvar | fault | Definition 8.1: a part does not work; distinct from ispad (failure) | provisional |
| otpornost na kvarove | fault tolerance | Definition 8.1 | provisional |
| jedinstvena točka ispada | single point of failure (SPOF) | Definition 8.1 | provisional |
| dostupnost | availability | Definition 8.2 | provisional |
| SLI, SLO, SLA | SLI, SLO, SLA | Kept as acronyms; mjera, cilj, ugovor | provisional |
| proračun pogrešaka | error budget | Google SRE | provisional |
| detektor ispada | failure detector | Definition 8.3 | provisional |
| otkucaj | heartbeat | Also used in 07 | provisional |
| zapis unaprijed (WAL) | write-ahead log | Definition 8.4; „dnevnik promjena (WAL)” in 06 | provisional |
| transakcijski outbox, relej | transactional outbox, message relay | Definition 8.5 | provisional |
| vrijeme vidljivosti | visibility timeout | SQS | provisional |
| idempotentan potrošač | idempotent consumer | Outbox and queues | provisional |
| kontrolna točka | checkpoint | Long jobs | provisional |
| prekidač (strujnog kruga) | circuit breaker | Definition 8.6 | provisional |
| zamjenski odgovor | fallback | Breaker open | provisional |
| pregrada | bulkhead | Notes only | provisional |

## Lecture 09 provisional terms (2026-12-09)

Agent suggestions from the Croatian Lecture 09 slide draft; none is lecturer-approved.

| Croatian term | English term | Context | Status |
| --- | --- | --- | --- |
| raspodijeljena transakcija | distributed transaction | Definition 9.1 | provisional |
| atomarna potvrda | atomic commit | Definition 9.2 | provisional |
| dvofazna potvrda (2PC) | two-phase commit (2PC) | Definition 9.3 | provisional |
| koordinator, sudionik | coordinator, participant | 2PC roles | provisional |
| pripremi / potvrdi / poništi | prepare / commit / abort | 2PC messages | provisional |
| nesigurna transakcija | in-doubt transaction | Coordinator crash | provisional |
| saga | saga | Definition 9.4 | provisional |
| kompenzacija | compensating transaction | Semantic undo | provisional |
| koreografija / orkestracija | choreography / orchestration | Saga coordination | provisional |
| semantička brava („na čekanju”) | semantic lock | Saga countermeasure | provisional |
| trajni tijek rada | durable workflow | Temporal | provisional |

## Lecture 10 provisional terms (2026-12-10)

Agent suggestions from the Croatian Lecture 10 slide draft; none is lecturer-approved.

| Croatian term | English term | Context | Status |
| --- | --- | --- | --- |
| posrednik poruka | message broker | Definition 10.1 | provisional |
| proizvođač / potrošač | producer / consumer | Messaging roles | provisional |
| red (poruka) | queue | Competing consumers | provisional |
| objavi-pretplati | publish-subscribe | Fan-out | provisional |
| potvrda (ack) | acknowledgement | Definition 10.2 | provisional |
| ponovna isporuka | redelivery | Ack missing | provisional |
| isporuka barem jednom / najviše jednom | at-least-once / at-most-once delivery | Definition 10.3 | provisional |
| otrovna poruka | poison message | Never processable | provisional |
| red mrtvih poruka (DLQ) | dead-letter queue | SQS | provisional |
| odašiljanje (FIFO, uzročno, totalno) | broadcast (FIFO, causal, total order) | Definition 10.4 | provisional |
| zapisnik događaja | event log | Definition 10.5 | provisional |
| particija, ključ, pomak | partition, key, offset | Kafka | provisional |
| grupa potrošača | consumer group | Kafka | provisional |
| zaostatak | consumer lag | Backpressure | provisional |
| povratni pritisak | backpressure | Push vs pull | provisional |
| guranje / povlačenje | push / pull | Delivery model | provisional |
| tračanje | gossip (epidemic) protocol | Broadcast without a broker | provisional |

## Lecture 11 provisional terms (2026-12-10)

Agent suggestions from the Croatian Lecture 11 slide draft; none is lecturer-approved.

| Croatian term | English term | Context | Status |
| --- | --- | --- | --- |
| particioniranje, particija (podataka) | partitioning (sharding), partition (shard) | Definition 11.1; clashes with „mrežna particija” | provisional |
| ključ particije | partition key | Definition 11.1 | provisional |
| po rasponu / raspršivanjem | range / hash partitioning | Placement | provisional |
| vruća particija | hotspot, hot partition | Definition 11.2 | provisional |
| dijeljenje pisanja (sufiks) | write sharding | DynamoDB | provisional |
| konzistentno raspršivanje | consistent hashing | Definition 11.3 | provisional |
| prsten, oznaka | hash ring, token | Cassandra | provisional |
| virtualni čvor | virtual node (vnode) | Cassandra | provisional |
| utor | hash slot | Redis Cluster | provisional |
| preraspodjela | rebalancing / resharding | Adding nodes | provisional |
| predmemorija uz aplikaciju | cache-aside | Definition 11.4 | provisional |
| promašaj (predmemorije) | cache miss | Cache-aside | provisional |
| usko grlo | bottleneck | Moving bottleneck | provisional |

## Lecture 12 provisional terms (2026-12-10)

Agent suggestions from the Croatian Lecture 12 slide draft; none is lecturer-approved.

| Croatian term | English term | Context | Status |
| --- | --- | --- | --- |
| autentikacija / autorizacija | authentication / authorization | Definition 12.1 | provisional |
| nulto povjerenje | zero trust | NIST SP 800-207 | provisional |
| token nositelja | bearer token | Definition 12.2 | provisional |
| tvrdnja (u tokenu) | claim | JWT sub, iss, aud, exp | provisional |
| ulaz (gateway) | API gateway | Token check at the edge | provisional |
| provjera ovlasti nad objektom | object-level authorization | OWASP API1:2023 (BOLA) | provisional |
| najmanje ovlasti | least privilege | Service permissions | provisional |
| uočljivost | observability | Definition 12.3 | provisional |
| metrika, zapis, trag | metric, log, trace | Three signals | provisional |
| raspon (traga) | span | Definition 12.4 | provisional |
| četiri zlatna signala: kašnjenje, promet, greške, zasićenost | four golden signals: latency, traffic, errors, saturation | Google SRE | provisional |
| uzbuna | alert, page | Alert on symptoms | provisional |
| brzina trošenja (proračuna pogrešaka) | burn rate | SLO alerting | provisional |
| obrana dizajna | design argument / justification | Definition 12.5 | provisional |

## Confirmed English teaching preferences

Additional provisional terms used in the synchronized Lecture 01 draft:

| Croatian term | English term | Context |
| --- | --- | --- |
| raspodijeljeni sustav | distributed system | Definition 1.1 |
| lokalno stanje | local state | State belonging to one process |
| paralelizam | parallelism | Simultaneous execution |
| latencija | latency | Time from request to reply |
| kapacitet veze | bandwidth | Link capacity, distinct from achieved throughput |
| propusnost | throughput | Actual completed work per unit time |
| djelomični ispad | partial failure | Some components fail while others continue |
| ponovni pokušaj | retry | Another attempt at the same intended operation |
| atomarnost | atomicity | Indivisibility relative to other operations |
| invarijanta | invariant | Rule in every permitted state |
| svojstvo sigurnosti | safety | Forbidden events never occur; distinct from security |
| svojstvo napredovanja | liveness | Specified progress eventually occurs; not "živost" (lecturer, 2026-10-20) |
| raspodijeljeno zaključavanje | distributed lock | At most one holder at a time; lecturer rejected "brava" (2026-10-20); confirm term |
| model sustava | system model | Explicit allowed behaviour and assumptions |
| mrežna particija | network partition | Communication unavailable between groups |
| ispad bez oporavka | crash-stop | Participant never resumes in the analysed execution |
| ispad s oporavkom | crash-recovery | Participant can restart; specify retained state |
| bizantski model | Byzantine | Arbitrary deviation from the protocol |
| sinkroni / asinkroni / djelomično sinkroni | synchronous / asynchronous / partially synchronous | Timing assumptions, not API styles |
| vertikalno / horizontalno skaliranje | scale up / scale out | Larger components / more components |
| razina konzistentnosti | consistency level | Cassandra acknowledgement requirement |
| dokaz rada | proof of work | Bitcoin chain selection and mining |
| većinski pošten hash-rate | honest majority of hash rate | Honest miners hold most mining compute; not node count; replaces "rudarska snaga" (lecturer, 2026-11-09) |

These are wording decisions from Lecture 01 review, not approved Croatian translations.

| Context | Preferred wording | Guidance |
| --- | --- | --- |
| Example section heading | Example | Avoid “Worked scenario”. |
| Invariant in introductory outcomes | a rule the system must always obey | Introduce “invariant” with a concrete example or footnote; avoid “invariant worth protecting”. |
| Prior knowledge | idempotency from Web Apps | Remind students that repeating an operation has the same effect as doing it once; replies may differ. |
| Project archive | ZIP file containing a Unity game project | Explain that it includes source code, scenes, and resources such as images and sounds. |

## Decision log

- 2026-09-19 — Lecturer-approved English definition: “A distributed system consists of independently executing components that communicate and coordinate through message passing to achieve a shared goal.” Applied to Definition 1.1 in the Lecture 01 chapter and slides. This approves the English wording, not a Croatian translation.

- 2026-09-15 — Lecturer established Croatian-first drafting and tuning, followed by English translation and lecturer review. Reuse lecturer-selected terminology across lectures.

- 2026-09-17 — Lecturer requested English-to-Croatian translation of Lecture 00. Terms above are agent suggestions for review, not lecturer-approved choices.

- 2026-09-17 — Lecturer chose „Proces” instead of „Radnik” for the Lecture 00 data-analysis diagram. Updated both diagram variants, editable source and alternative text; English „Process” remains pending translation review. This is a contextual label choice, not a general replacement of every use of „worker”.

- 2026-09-17 — Lecturer selected „ispad” instead of „otkaz”. Applied to all three occurrences in Lecture 00, including natural noun phrasing in the course overview. No other Croatian slide/chapter sources currently contain the rejected term.

- 2026-09-18 — Lecturer approved the Lecture 00 row: „Sigurnost i procjena arhitekture” / „Koja jamstva sustav može pružiti i pod kojim pretpostavkama?”. English wording updated consistently, pending translation review.

- 2026-11-10 — Lecturer chose „nazivlje” for naming instead of „imenovanje”. Applied to Lecture 04 (title, slides, chapter, timing, brief).
