# Sources and provenance

All diagrams and simulators are original (see `illustrations.md`). The portal scenario (topic confirmation; services Teme, Obavijesti, Kalendar, Izvještaji) continues Lectures 01–09.

## Checked claims (2026-12-10)

| Claim (slide) | Source | Supporting text |
| --- | --- | --- |
| Fanout exchange copies a message to all bound queues; exchanges route to queues (7) | [RabbitMQ, AMQP 0-9-1 concepts](https://www.rabbitmq.com/tutorials/amqp-concepts) | "A fanout exchange routes messages to all of the queues that are bound to it" |
| Several workers on one queue share messages round-robin (7) | [RabbitMQ, Work Queues tutorial](https://www.rabbitmq.com/tutorials/tutorial-two-python) | "This way of distributing messages is called round-robin." |
| Unacked delivery is requeued when the channel or connection closes; redeliveries carry `redeliver` (8) | [RabbitMQ, Consumer Acknowledgements](https://www.rabbitmq.com/docs/confirms) | "is automatically requeued when the channel (or connection) on which the delivery happened is closed" |
| Prefetch limits unacknowledged deliveries on a channel (17) | RabbitMQ, Consumer Acknowledgements | "The value defines the max number of unacknowledged deliveries that are permitted on a channel." |
| Save position then process → at-most-once; process then save → at-least-once; Kafka guarantees at-least-once by default (9) | [Apache Kafka 3.9, Design](https://kafka.apache.org/39/design/design/) | "Otherwise, Kafka guarantees at-least-once delivery by default" |
| Exactly-once within Kafka; other destinations need cooperation (10, 21) | Kafka Design | "Exactly-once delivery for other destination systems generally requires cooperation with such systems" |
| Each partition consumed by exactly one consumer in a group; position is an integer per partition; rewind (15, 16) | Kafka Design | "each of which is consumed by exactly one consumer within each subscribing consumer group at any given time" |
| Same key → same partition; per-partition order; events not deleted after consumption, retention configurable (15, 16) | [Apache Kafka 3.9, Introduction](https://kafka.apache.org/39/getting-started/introduction/) | "events are not deleted after consumption" |
| Push overwhelms a slower consumer; pull lets it fall behind and catch up (17) | Kafka Design, "Push vs. pull" | "A pull-based system has the nicer property that the consumer simply falls behind and catches up when it can." |
| DLQ after maxReceiveCount receives; isolates messages not processed successfully (12) | [AWS, Amazon SQS dead-letter queues](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html) | "the number of times a consumer can receive a message from a source queue before it is moved to a dead-letter queue" |
| FIFO, causal and total order broadcast; receive vs deliver; hold-back (13, 14) | Kleppmann, *Distributed Systems* lecture notes, Cambridge 2021/22, §4.2 (CC BY-SA), local copy `references/legacy/extracted/dist-sys-notes` | "If broadcast(m1) → broadcast(m2) then m1 must be delivered before m2" |
| Gossip: forward to a few random nodes; high probability, resilient (20) | Kleppmann §4.3, slide 83 | "the probability of a message not being delivered can be very small" |

Kafka's unversioned `/documentation/` page returned only a redirect stub to the fetch tool; the 3.9 pages above were read directly.

## Not verified in this session

- SQS caveat: for standard queues with maxReceiveCount above 3, a message received 3 or more times without deletion is moved to the back of the queue. Not mentioned on the slide.

## Legacy material candidates

RS-04-Broadcasting.pdf pp. 3–19 (broadcast forms, gossip) used as a checklist; broadcast algorithms and algorithm exercises not used. dist-sys-notes.pdf pp. 40–45 used.

See the [legacy inventory and review notes](../../references/legacy/README.md).
