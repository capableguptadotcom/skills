# Handoff: AgentBoard v1. The demo clock bug is fixed; next is slice-map slice 3 (ordering and restarts)

**Written:** 2026-11-29 · **Branch:** `main` @ `6c01d26`

## Objective and scope

The goal is to build AgentBoard v1 slice by slice, following [docs/plans/slice-map.md](plans/slice-map.md). Agents push reports to a public endpoint, and ops engineers watch a board that shows each agent as live, stale or offline. This repo is a sandbox for a skills training video: commit `0696e84` planted a bug on purpose, and `6c01d26` fixed it in the "diagnose" step.

Out of scope: claiming v1 fixes last month's hung-agent incident (slice-map says not to), and deployment.

The session that wrote this note had no earlier conversation to draw on, so the objective comes from the commits and docs, not from anything the user said.

## Decisions

| Decision | Reason |
| --- | --- |
| Slices go end to end, not by layer ([slice-map.md](plans/slice-map.md)) | A layer slice can't be used until the last one lands |
| Server time is in **milliseconds**, through `serverNow()` in `src/state.ts` | The thresholds (`STALE_AFTER_MS`, `OFFLINE_AFTER_MS`) are in ms. The planted `Math.floor(Date.now()/1000)` meant silent agents almost never went stale or offline (INV-4, INV-5) |
| The production clock is defined next to the thresholds, not in `main.ts` | Keeps the unit and the thresholds in one place, and lets a test exercise the real clock |

## Done

- Slice-map slices 1–2 are built. In git they are commits `d6a30b8` and `e20e471` (skeleton, board, sample agent) and `f07bd8d` (live/stale/offline). The commit slice numbers don't match the map's: commit "slice 3" is map slice 2.
- Seconds-clock bug fixed (`6c01d26`), with a regression test in `test/slice3.test.ts`. It checks that the production clock goes live at 29 s, stale at 30 s and offline at 2 min.
- `npm test`: 20 of 20 passing (checked 2026-11-29).
- `npm run typecheck`: clean (checked 2026-11-29).
- Not checked: running the app by hand (`npm start` plus `npm run agent`, then kill the agent to see the stale/offline timing), and any deployed network-split check.

## Current state

```
Branch: main
Commit: 6c01d26 Fix seconds clock (diagnose step)
Upstream: none (branch not pushed)
Staged:
  none
Unstaged:
  none
Untracked:
  none
Recent commits:
  6c01d26 2026-11-29 Fix seconds clock (diagnose step)
  0696e84 2026-11-29 Plant demo bug (for training video)
  f07bd8d 2026-11-29 Develop slice 3: live / stale / offline
  e20e471 2026-11-29 Develop slice 2: live dashboard and sample agent
  d6a30b8 2026-11-29 Develop slice 1: store, registration and report endpoint
Stashes:
  none
```

Nothing is half-finished. The working tree was clean when this note was written (apart from this file) and nothing has been pushed (there is no upstream).

## Open problems

- **The wiki is out of date.** [docs/wiki/invariants.md](wiki/invariants.md) still lists INV-1 to INV-5, INV-8, INV-9 and INV-11 as "Gap: not built", with no tests, even though slices 1–2 and the INV-5 tests exist. Nothing has been tried yet.
- **An open question in slice-map still needs the owner's answer:** how do customer ops engineers reach a board that only our network can reach? It has to be settled before the first deploy.

## Next action

Plan slice-map slice 3, "Ordering and restarts" (INV-6, INV-7), using the `shape-change` skill. Its done-checks: resending an older or duplicate sequence number within the same run ID doesn't replace the newer status, and a new run ID starting at sequence 0 shows as live with its new status within 10 s. The report payload already accepts the run ID and sequence number (INV-11).
