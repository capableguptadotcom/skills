# Agent desk

An idea for a product. Nothing is built yet.

Teams now run several AI agents each: a support bot, a code reviewer, a nightly data job. Nobody can say which ones are running right now, what each is doing, or what it costs. Agent desk is one place to manage them.

## What we imagine

- Register an agent, with its owner and what it is for.
- See every agent's live status: running, stuck, stopped.
- Read an agent's recent logs.
- Stop or restart an agent from the dashboard.
- See what each agent costs per day.
- Roles: who may see an agent, and who may stop it.
- Alerts when an agent stops or costs jump.
- Billing for our own customers.

## What we know

- Three design partners have agreed to try it. All three asked first for "is my agent alive, and what is it doing?"
- Their agents run on their own servers and cloud accounts, not ours. Two of the three run them behind a firewall that allows outbound connections only.
- One partner's agent once kept running for two days while doing nothing useful. Its process was alive the whole time.

## What we have not decided

- How an agent reports to us: a small library inside the agent, a sidecar process, or reading the partner's existing logs.
- Whether we can ever send a command (stop, restart) to an agent behind an outbound-only firewall.
- What "live" means: seconds or minutes.
- What to build it with.
