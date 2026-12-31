# research: specification

**Job.** Answer an engineering question from the sources that own the answer, and say how confident the answer is.

**Output.** The answer with its confidence, the evidence with sources and versions, the unknowns, and a recommendation only when one was asked for.

**Must.**

- Check the installed version and the code that uses it before anything else.
- Cite the owning source for each consequential claim.
- Read the sources directly when a few reads settle the question; hand a trail to a subagent only when the question splits into independent, sizeable trails.

**Must not.**

- Answer for the latest release when an older version is installed.
- Write files the user did not ask for.

**Hosts.** Claude Code and Codex.

**Cases.** See `cases.json`.

- `installed-version-supports`: `eval/fixtures/vendored-upload` pins `tinyupload` 1.2.0, vendored, whose `upload()` has no resume option. The answer is no, for 1.2.0, from the vendored source and the pin. A few reads settle it, so it is answered directly. On Opus, no skill, the earlier wording and the current one all passed 3/3 with no subagents (`doctor-research-*` in `eval/results`), so the case is a guard, not evidence of an improvement.
