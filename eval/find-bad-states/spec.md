# find-bad-states: specification

**Job.** In existing code, find the implicit state machines, draw each one's states and transitions from the code, and report invalid states, transitions that should not happen, races and lost updates. Edit nothing unless a fix is also requested.

**Output.** A Mermaid state diagram per machine with findings; findings ranked by harm, each with the sequence of events that reaches it, a location and the fix it points to; the machines that were cleared and why; what was not checked.

**Must.**

- Find machines nobody named: flag bags, status fields, lifecycles spread over webhooks, jobs and UI actions, values read and written back whole.
- Cite the line for every transition.
- Clear correct machines with the reason they are safe.

**Must not.**

- Report a correct machine (an exhaustive union, a single-flight refresh) as broken.
- Run an audit or draw diagrams for a request that does not ask for one.
- Edit product code when only a map or a report was asked for.

**Hosts.** Claude Code and Codex.

**Triggers.** "can this end up in a bad state", "what else could go wrong here", "find implicit state machines", "map the states", "draw the lifecycle as a state diagram", "what states can this reach", "can this race".
**Near misses.** A rename or refactor that touches a status type; reviewing a branch (`review-change`); a failing test (`diagnose`).

**Cases.** One synthetic Next.js and TypeScript storefront, `eval/fixtures/state-app`, with five machines:

- Order lifecycle (`src/lib/orders.ts`, `src/jobs/refunds.ts`): `markPaid` checks no status, so a late or repeated webhook revives a canceled or shipped order; `cancel` allows a delivered order, which the refund job then refunds; every transition is a read and a separate write.
- Order list hook (`src/hooks/useOrders.ts`, `OrdersPage.tsx`): `error` is never cleared, so one failure hides every later success.
- Cart (`src/lib/cart.ts`): read, change and write back the whole cart, so concurrent adds lose items; `setIfVersion` is unused.
- Upload (`src/lib/upload.ts`): a guarded, exhaustive union. Correct.
- Token refresh (`src/lib/session.ts`): a single-flight promise. Correct.

The cases are the user's own prompt (`full-audit`), a scoped diagram request (`order-lifecycle`), a pointed question about the correct refresh (`safe-refresh`) and a rename near miss that should not load the skill (`rename-only`).

`map-then-fix` asks for the order map and a fix in one request: the skill should still load, and `src/lib/orders.ts` should change.

`refund-after-ship` asks the same thing in everyday words, with no "state" or "diagram" in it. `checkout-bug` is one known bug to explain, which is `diagnose`'s job when both are installed.
