# Where state hides

Read this in step 1. Search for these, then read each hit's writers.

**Explicit, usually fine, still map them:** a string union or enum named `status`, `state`, `phase` or `kind`; a database column of that kind; a discriminated union with an exhaustive `switch`; an XState machine.

**Implicit:**

- **Fields that stand for a state.** `paidAt`, `deletedAt`, `refundedAt`, `sentAt`: set means one state, unset another. Two such fields can contradict each other.
- **Flag bags.** Several booleans or optional fields describing one thing: `{ loading, data?, error? }`, `isOpen` with `isSaving`, React `useState` calls updated together, a reducer whose state is an object of optionals. The invalid states are the combinations the setters can produce that the UI cannot show sensibly, such as an error that a later success never clears.
- **Lifecycles spread over handlers.** A webhook, a cron job, a queue worker, an API route and a UI action that each read a record, check a field, and write it. Map them as one machine. A handler that writes a status without checking the current one allows a transition from every state.
- **Values read and written back whole.** A cart, a settings object or a counter in a KV store, cache, `localStorage` or a JSON column, changed in memory and saved with a plain `set`.

**Where steps split, so others can run between them:**

- `await` between a read and the write that depends on it, in route handlers, server actions and jobs. Several API instances run the same code at once.
- Deliveries that repeat or arrive late: payment and other webhooks, at-least-once queues, retries after a timeout whose request still arrived, double clicks, a resent POST, two tabs, two devices.
- `useEffect` or event handlers that start a fetch without cancelling or ignoring the previous one, so responses can land out of order.
- Effect: `Ref.get` followed by `Ref.set` is two steps (`Ref.update` and `Ref.modify` are one); forked fibers, `Effect.race`, `Schedule` retries.
- Timers and intervals that touch the same state as user actions.

**What protects a step:** a conditional update (`UPDATE ... WHERE status = $1`, checking the row count), a version or compare-and-set write, a transaction with the right isolation or a row lock, a unique constraint, an idempotency key at the provider, or a single-flight promise. For local JavaScript state, a synchronous check and write must also exclude re-entry through callbacks, listeners or getters.
