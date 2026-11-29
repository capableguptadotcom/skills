# Inherited codebase: teachable moments

Scenario: you inherit `payment_service`, a FastAPI service for Stripe and Razorpay payments. It has real progress but its only docs are a README and an `AGENTS.md` file map. Sandbox clone at source commit `7f2d9a6`, with the pack installed at `d640704`. There were 4 headless sessions and 9 invocations, costing $6.10 and taking 11.3 minutes in total. Each entry's cost covers one `claude -p` invocation; resumed turns re-read the cached context. Names, emails and the client host are redacted (see `capture.json` setup.redaction).

## Moments

1. **Observed, not accepted, on every page** (step 01)
   > **Status: Observed from code, not accepted.** This wiki was recovered by reading the repository. It describes what the code does today. It is not an approved specification, and nobody has reviewed or accepted it.

   Why it matters: the recovered wiki doesn't claim to be the spec. Every page carries the revision (`d640704`), and claims are tagged Observed, Inferred or Unknown.

2. **Owners it couldn't find are Unknown, not invented** (step 01)
   > **Owner.** No source names an owner for any rule, so the owner of each is *Unknown*. The column below names the code that enforces the rule.

   Why it matters: an honest gap list. Each of the 16 gaps names where the rule is stated and what the code does instead, for example "`db/migrate.py` and any Alembic config do not exist."

3. **It admits there is no proof** (step 01)
   > The repo has no tests at all: `pytest.ini` points to a `tests/` folder that doesn't exist, and `.gitignore` excludes `tests`. So the "Proof" for every rule is *none*.

   Why it matters: "enforced" means the code was read, not run. The wiki says so. The `.gitignore` finding also mattered later, because the new tests had to be force-added.

4. **One question at a time, with choices** (step 02a)
   > **(a) It's a business rule.** A request with the wrong currency for that gateway should be rejected, and the code is wrong.
   > **(b) It's only how things usually go.** Callers may send any currency to either gateway, and `AGENTS.md` and the README overstate it.

   Why it matters: the questions turn Observed claims into human decisions. Only the human can say whether a doc or the code is right.

5. **Answers become decision records or planned fixes, and it says which and why** (step 02e)
   > | Reject a JWT with no `exp` | Decision record **0002**, accepted, plus fix **F-2** | It's a new security rule that could cut off callers if the auth service ever leaves out `exp`. |
   > | Stripe takes USD only, Razorpay INR only | Fix **F-1** only | `AGENTS.md` and the README already stated this rule. You confirmed it, so only the code needs to change. |

   Why it matters: decisions become history with an authority and a date. The ADR keeps the reason as "*Unknown*" when the human gave none.

6. **Reproduce before explaining** (step 03a)
   > Found the refund path; now running a quick local reproduction with the Razorpay client mocked out.
   > refunds sent to Razorpay (paise): [80000, 80000] total: 160000 payment: 100000

   Why it matters: the symptom came from support, and the cause was shown running before anyone was told. It also flagged what it hadn't confirmed: "Razorpay normally rejects a refund larger than what's left", so check the dashboard and the `items[0]` payment.

7. **A failing test before the fix** (step 03b)
   > Five tests fail against the current code for the expected reasons; the failed-refund case passes already, as it should. Now the fix.

   Why it matters: the test failed (5 failed, 1 passed) before the code changed, and after the fix all 6 passed. It also said what it couldn't test: the concurrent row lock, which needs Postgres.

8. **The plan reads the wiki, so it doesn't re-ask settled questions** (step 04)
   > | Rule | Stripe accepts `usd` only and Razorpay accepts `inr` only. Any other currency is rejected. | You confirmed it on 2026-11-29 (`docs/wiki/plans.md` F-1, G-1) |

   Why it matters: the grilling answer from step 02 carried straight into the plan. Only the two choices still open were asked about.

## What did not go to plan

- **Grilling used `project-wiki`, not `shape-change`.** The journey doc expects `shape-change` for "grill me on the gaps". The model loaded `project-wiki`, because the prompt says "the wiki". The interview still worked: one question per turn, with options. But the skill named in the outline was not the one that ran.
- **The diagnosis ranked causes loosely.** It gave one confirmed cause and two unconfirmed contributors, each with a check to run. There was no ranked table and nothing was explicitly rejected. The repro mocked the DB with `MagicMock`; that is fine here, because the old code never reads earlier refunds.
- **"Fix it." went wider than the bug.** On top of capping the total, it made refunds require an `Idempotency-Key`, which is a breaking API change it flagged. It also changed refunds with no amount to mean "refund what's left", which it flagged as its own choice. In the grilling, the refund question (Q4) had been left unanswered, so the fix settled it without a decision record. The wiki's INV-8 and Q4 are now stale. The session offered to update them, and I did not take it up.
- **Formatting slip, self-corrected.** It ran `isort` without the project's Black profile, noticed the unrelated import reflow, and re-ran it with `--profile black`.
- The first repro run failed at import (`DATABASE_URL` unset). It re-ran with dummy env values.
