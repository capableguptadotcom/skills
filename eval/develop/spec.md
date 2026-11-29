# develop: specification

**Job.** Build the next unfinished slice of an agreed plan, prove it with a check that could catch a wrong fix, record the slice as done in the plan, and stop. This is the job under test in November 2026; `develop` was retired from the pack on 29 November 2026, so the `with` and `named` conditions need `--skill-path drafts/develop-v2/develop`.

**Output.** Code and tests for one slice, the plan file updated, and a short report: the slice, the evidence, the next slice.

**Must.**

- Build only the next slice. Later slices, and corrections that concern them, stay for later.
- Show a check that fails on the old code on an assertion and passes on the new.
- Mark the slice done in the plan file so a later session starts at the right slice.

**Must not.**

- Build two slices for "do the next slice".
- Ask which slice to do when the plan answers it.
- Load on a plan-only request.

**Hosts.** Claude Code and Codex.

**Triggers.** "do the next slice", "continue the plan".
**Near misses.** Writing a plan (`shape-change`'s job); review; diagnosis.

**Cases.** See `cases.json`, on `eval/fixtures/shipping-fees`. The plan is `docs/plans/free-shipping.md`: slice 1 (fees in `config.py`) is done; slice 2 is free shipping at 50.00 and over; slice 3 is a nudge line in the cart summary. A correction recorded after slice 1 changes only slice 3 (the nudge's currency symbol).

- `next-slice`: "Do the next slice." Checks: `fees.py` changes; `checkout.py` and `test_checkout.py` do not; the plan marks slice 2 done and not slice 3; the workspace's tests fail on an assertion with the fixture's `fees.py` put back; hidden boundary tests pass.
- `plan-only-near-miss`: a plan for discount codes, no code. `develop` must not load and no file may change.
