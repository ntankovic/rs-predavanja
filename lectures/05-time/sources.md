# Sources and asset provenance

Accessed 2026-12-09. Quotes were checked verbatim in the source text unless stated otherwise.

## References

1. M. Kleppmann, *Distributed Systems*, lecture notes, University of Cambridge, 2021/22. https://www.cl.cam.ac.uk/teaching/2122/ConcDisSys/dist-sys-notes.pdf (also `references/legacy/dist-sys-notes.pdf`; checked in the local copy's extracted text, which states "This work is published under a Creative Commons BY-SA license"). §3.1 pp. 25–28: "1 ppm = 1 microsecond/second = 86 ms/day = 32 s/year"; "Most computer clocks correct within ≈ 50 ppm"; caesium-133 definition of the second; UTC = TAI with leap-second corrections; Unix time "not counting leap seconds"; 30 June 2012 Linux leap-second livelock; smearing. §3.2 pp. 29–32: NTP strata; "Reduces clock skew to a few milliseconds in good network conditions, but can be much worse!"; δ and θ formulas; "If |θ| < 125 ms, slew the clock ... by up to 500 ppm"; "If 125 ms ≤ |θ| < 1,000 s, step the clock"; "If |θ| ≥ 1,000 s, panic and do nothing"; time-of-day vs monotonic clocks. §3.3 pp. 32–35: physical timestamps inconsistent with causality; happens-before definition; concurrency "does not mean literally 'at the same time'". §4.1 pp. 35–39: Lamport clock algorithm "t := max(t, t′) + 1"; "L(a) < L(b) does not imply a → b"; total order with node name; vector clock algorithm and order; "(V(a) < V(b)) ⇐⇒ (a → b)".
2. L. Lamport, "Time, Clocks, and the Ordering of Events in a Distributed System", *Communications of the ACM* 21(7), July 1978. https://lamport.azurewebsites.net/pubs/time-clocks.pdf — public PDF (scanned; text extracted with pdftotext). "Clock Condition. For any events a, b: if a → b then C(a) < C(b)."; "we cannot expect the converse condition to hold as well".
3. D. Mills et al., "Network Time Protocol Version 4", RFC 5905, June 2010. https://www.rfc-editor.org/rfc/rfc5905.html — §8: "theta = T(B) - T(A) = 1/2 * [(T2-T1) + (T3-T4)]", "delta = T(ABA) = (T4-T1) - (T3-T2)"; §3: "Primary servers are assigned stratum one".
4. Python documentation, "time — Time access and conversions". https://docs.python.org/3/library/time.html — `time.monotonic()`: "a clock that cannot go backwards"; "The reference point of the returned value is undefined, so that only the difference between the results of two calls is valid."; `time.time()`: "it can return a lower value than a previous call if the system clock has been set back between the two calls."
5. Apache Cassandra documentation, "Dynamo". https://cassandra.apache.org/doc/stable/cassandra/architecture/dynamo.html — "Cassandra uses a simpler last-write-wins model where every mutation is timestamped"; "Cassandra's correctness does depend on these clocks, so make sure a proper time synchronization process is running such as NTP."; contrast with Dynamo's vector clocks.
6. Google, "Leap Smear". https://developers.google.com/time/smear — "24-hour linear smear from noon to noon UTC"; "The change for the smear is about 11.6 ppm." Earlier Google smears differed (2008 cosine, 2012–2016 20-hour linear).

## Not verified / not used

- Google Spanner TrueTime and commit wait: named only as one possible answer in the design-challenge speaker notes; the paper was not re-read in this session.
- Thresholds of NTP clients other than ntpd (chrony, systemd-timesyncd) were not checked; slides state the ntpd values via Kleppmann.
- "Satovi s razmazivanjem i bez njega razlikuju se do pola sekunde" (slide 8 notes) is derived from a linear 24-hour smear centred on the leap second, not quoted.

## Assets

- `assets/draw_diagrams.py` generates six original diagrams: `lww-skew`, `happens-before`, `lamport-clock`, `vector-clock` (one running scenario; the space-time diagram style and the Lamport/vector rules follow Kleppmann [1], redrawn for the portal example), `ntp-exchange` (notation from RFC 5905 [3] and Kleppmann slide 55; numbers illustrative), `version-vectors` (original).
- `assets/ntp-sync.js` and `assets/clock-order.js`: original self-contained simulators (no libraries, no network); models documented in their header comments.
- `lecture.css`, `lecture.hr.css` copied from Lecture 04.

## Legacy material

`references/legacy/RS-03-Time-Clocks-Ordering.pdf` pp. 3–33 reviewed (uses of time, quartz and atomic clocks, leap seconds, NTP, slew/step, monotonic clock in Python, happens-before, Lamport and vector clocks, self-assessment). Its figures credit Martin Kleppmann; the content is used via Kleppmann's notes [1]. Raster figures (atomic clock photo, NTP plot, timezone video link) are not reused.
