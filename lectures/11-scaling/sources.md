# Sources and provenance

All diagrams and simulators are original (see `illustrations.md`). The portal scenario continues Lectures 01–10.

## Checked claims (2026-12-10)

| Claim (slide) | Source | Supporting text |
| --- | --- | --- |
| Range, list and hash partitioning (7) | [PostgreSQL, Table Partitioning](https://www.postgresql.org/docs/current/ddl-partitioning.html) | "The table is partitioned by specifying a modulus and a remainder for each partition." |
| Partition key determines the partition; poor key design creates hot partitions that are throttled; many distinct, uniformly accessed values (9) | [AWS, DynamoDB uniform load](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-partition-key-uniform-load.html) | "can create "hot" partitions that result in throttling" |
| A partition delivers at most 3,000 read units and 1,000 write units per second (9 notes) | [AWS, DynamoDB partition key design](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-partition-key-design.html) | "Every partition in a DynamoDB table is designed to deliver a maximum capacity of 3,000 read units per second" |
| Write sharding with a random suffix; reads must query all suffixes (11) | [AWS, DynamoDB write sharding](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-partition-key-sharding.html) | "to read all the items for a given day, you would have to query the items for all the suffixes" |
| hash mod N: adding a node invalidates almost all mappings; consistent hashing moves a small fraction; tokens on a ring; virtual nodes even out load (13, 14) | [Apache Cassandra, Dynamo architecture](https://cassandra.apache.org/doc/latest/cassandra/architecture/dynamo.html) | "In this naive scheme, however, adding a single node might invalidate almost all of the mappings." |
| 16384 hash slots, CRC16(key) mod 16384, hash tags, resharding moves slots (15) | [Redis cluster specification](https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/) | "The cluster's key space is split into 16384 slots" |
| Adding Kafka partitions does not repartition existing data; may disturb consumers relying on partitions; no automatic redistribution (15) | [Apache Kafka 3.9, Basic operations](https://kafka.apache.org/39/operations/basic-kafka-operations/) | "adding partitions doesn’t change the partitioning of existing data" |
| Cache-aside: miss → read store, add to cache; update → write store, invalidate; expiration; no consistency guarantee (17) | [Microsoft, Cache-Aside pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside) | "The Cache-Aside pattern doesn't guarantee consistency between the data store and the cache." |

## Not verified in this session

- Redis spec: only the first part of the page was read verbatim; all four quoted claims are in that part.
- The anti-pattern "partition only when one node no longer fits" is teaching advice, not a quoted source.

## Legacy material candidates

RS-01-Intro.pdf pp. 34–37 (scalability dimensions, scale up/out, hiding latency) used as a checklist; pp. 41–51 (HPC, grid, cloud system types) not used here.

See the [legacy inventory and review notes](../../references/legacy/README.md).
