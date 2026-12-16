# Sources and provenance

All diagrams and simulators are original (see `illustrations.md`). The portal scenario continues Lectures 01–11.

## Checked claims (2026-12-10)

| Claim (slide) | Source | Supporting text |
| --- | --- | --- |
| No implicit trust from network location; authentication and authorization are discrete functions before access (6) | [NIST SP 800-207, abstract](https://csrc.nist.gov/pubs/sp/800/207/final) | "there is no implicit trust granted to assets or user accounts based solely on their physical or network location" |
| Bearer token: any party in possession can use it; protect in transit with TLS (7) | [RFC 6750](https://www.rfc-editor.org/rfc/rfc6750) | "Clients MUST always use TLS (https) or equivalent transport security when making requests with bearer tokens." |
| JWT claims sub, iss, aud, exp; reject after exp; reject if not in aud; may be signed (JWS) (7) | [RFC 7519](https://www.rfc-editor.org/rfc/rfc7519) | "identifies the expiration time on or after which the JWT MUST NOT be accepted for processing" |
| BOLA is API1:2023; attacker changes the object ID; check in every function using a client ID; random IDs preferred but not a replacement (8) | [OWASP API Security Top 10 2023, API1](https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/) (redirects to api-security.owasp.org) | "by manipulating the ID of an object that is sent within the request." |
| Four golden signals; successful vs failed latency; what's broken and why; every page actionable; page on symptoms (12) | [Google SRE, Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/) | "The four golden signals of monitoring are latency, traffic, errors, and saturation." |
| Burn rate: how fast the service consumes the error budget (12 notes) | [Google SRE Workbook, Alerting on SLOs](https://sre.google/workbook/alerting-on-slos/) | "Burn rate is how fast, relative to the SLO, the service consumes the error budget." |
| Trace as the path of a request; span as a unit of work with name, parent, timestamps; context propagation (13) | [OpenTelemetry, Traces](https://opentelemetry.io/docs/concepts/signals/traces/) | "A span represents a unit of work or operation." |
| traceparent has version, trace-id, parent-id, trace-flags; example value (13) | [W3C Trace Context](https://www.w3.org/TR/trace-context/) | "Value = 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01" |
| Fallacy "the network is secure" (6) | Lecture 01 (Oracle, Fallacies of distributed systems); legacy RS-01 p. 38 | — |

## Not verified in this session

- The NIST SP 800-207 PDF could not be read; only the abstract page was used.
- mTLS as a common way to give services an identity (speaker note) is not sourced.
- The definition of observability (12.3) is a teaching paraphrase, not a quoted source.

## Legacy material candidates

RS-01-Intro.pdf p. 38 (fallacies, used via Lecture 01) and p. 66 (IoT security, not used); RS-02-RPC-Models.pdf pp. 47–50 (availability, SLO/SLA, fault tolerance; already used in 08).

See the [legacy inventory and review notes](../../references/legacy/README.md).
