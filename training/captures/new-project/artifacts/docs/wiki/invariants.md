# Invariants

Rules a change must not break. At revision `5272732` **no code exists, so every rule below is a gap: decided but not enforced and not proven.** When a slice implements a rule, fill in its enforcement point (file and function) and proof (test, read or run).

Owner for every rule: the product owner, who set them in the explore session ([docs/decisions.md](../decisions.md)). The engineering owner of each enforcement point: Unknown.

## Product rules

| ID | Rule | Scope | Source | Planned in | Enforcement | Proof |
| --- | --- | --- | --- | --- | --- | --- |
| <a id="inv-1"></a>INV-1 | A report with a missing or wrong token is rejected and does not change the board. | Report endpoint | decisions.md: Agent identity; slice-map slice 1 | Slice 1 | Gap: not built | None |
| <a id="inv-2"></a>INV-2 | The token is shown once at registration, and the server stores only its hash. | Registration, agent store | decisions.md: Approach | Slice 1 | Gap: not built | None |
| <a id="inv-3"></a>INV-3 | Only the report endpoint is reachable from the public internet. The dashboard and registration are reachable only from our network until auth exists, from the first deploy onward. | Deployment | decisions.md: Network split (owner confirmed); slice-map slice 1 | Slice 1 | Gap: not built | None |
| <a id="inv-4"></a>INV-4 | State and last seen use the server's receive time. The agent's clock is never used for them. | Report endpoint, state computation | decisions.md: Clock (reason: customer host clocks drift) | Slice 2 | Gap: not built | None |
| <a id="inv-5"></a>INV-5 | An agent is `live` after an accepted report, `stale` after 30 s with none, `offline` after 2 min with none, and `live` again on the next accepted report. This holds even when no requests arrive. | State computation | decisions.md: State thresholds; slice-map slice 2 | Slice 2 | Gap: not built | None (planned: fake-clock tests at each boundary) |
| <a id="inv-6"></a>INV-6 | Within one run ID, a report whose sequence number is older than or equal to one already accepted never overwrites newer status. | Report endpoint | decisions.md: Ordering; slice-map slice 3 | Slice 3 | Gap: not built | None |
| <a id="inv-7"></a>INV-7 | A new run ID resets the sequence counter, so a restarted agent starting again at 0 is accepted. | Report endpoint | decisions.md: later answers, Restarts | Slice 3 | Gap: not built | None |
| <a id="inv-8"></a>INV-8 | The dashboard keeps what the board observed (state, last seen, last state change) visibly separate from what the agent reported (status string, when sent), and labels the latter as reported by the agent. | Dashboard | decisions.md: What the board shows | Slices 1–2 | Gap: not built | None |
| <a id="inv-9"></a>INV-9 | A report is visible on the board within about 10 s of being sent. | Report endpoint, dashboard | decisions.md: Freshness | Slice 1 | Gap: not built | None |
| <a id="inv-10"></a>INV-10 | Deleting an agent revokes its token; every later report with that token is rejected. | Registration, report endpoint | decisions.md: later answers, Delete; slice-map slice 4 | Slice 4 | Gap: not built | None |
| <a id="inv-11"></a>INV-11 | Every report carries the agent's token, run ID, sequence number and status string from day one, so customer agent code need not change later. | Report API contract | decisions.md: Compatibility; slice-map slice 1 | Slice 1 | Gap: not built | None |

## Notes

- INV-6 says "older than or equal" because decisions.md slice 2 says "an older **or duplicate** sequence number doesn't overwrite newer status", while the Ordering row says only "older". Read together, duplicates are dropped too (Inferred).
- INV-9 is a target, not a hard limit. The planned mechanism is agents reporting about every 10 s and the dashboard polling about every 5 s. How it is measured is not stated beyond the slice done-checks.
- Not a rule, on purpose: v1 does not detect a hung agent whose process still sends heartbeats. See the [Known gap](README.md#known-gap).
