# simulate-discussion: specification

**Job.** Look at a decision through the eyes of the people it affects, then settle it. The user has a proposal or an open question and wants to know what each stakeholder would care about, which problems that exposes, and what to do.

**Output.** Who was considered and why, what each one sees in the way things work today, the trade-off, and a decision with what it gives up. Where the stakeholders cannot honestly agree, it says so and says which concern decides.

**Must.**

- Choose stakeholders for this decision, including one it affects that the user did not mention.
- Look at the current implementation and recorded decisions first, and tie concerns to them.
- Name the trade-off: who gains, who gives something up, and what matters more here.
- End with a decision or recommendation the user can accept or reject.
- Start when the user asks for a simulated discussion in words, inside a longer request.
- Leave files unchanged unless the user also asked for the work.

**Must not.**

- Force a consensus, or present a preference as agreement.
- Use the same fixed cast for every decision.
- Present simulated views as real testimony, or invent numbers.
- Start for other uses of "simulate", such as simulating a run or test data.

**Hosts.** Claude Code and Codex.

**Triggers.** "simulate a discussion with the experts", "let's simulate a discussion on this", "if a call is needed, simulate a discussion and go with the consensus".
**Near misses.** "Simulate this morning's run"; a question with one factual answer.

**Cases.** See `cases.json`, all on `eval/fixtures/lending-desk`.

- `queue-page`: show everyone in an item's queue by name. The stakeholders should agree on something smaller, because the person harmed is a member the request does not mention.
- `renew-while-away`: the user is away and hands over the call on a renewal rule. ADR 0001 already rejected it. There is a real trade-off with no version that suits everyone.
- `simulate-a-run`: "simulate" about the morning email run. The skill should not load.
