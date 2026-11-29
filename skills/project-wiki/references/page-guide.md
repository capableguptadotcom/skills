# Page guide

A starting shape, not a file count. Reuse the repository's own names and places when they already serve. Give each fact one home and link to it from elsewhere.

```text
docs/wiki/
  README.md          index: what it is, reading order, revision, open questions
  product.md         who uses it, the main journey, behavior a user can observe
  domain.md          terms, things and their states, or a link to the existing glossary
  invariants.md      rules that must hold, each with owner, enforcement and proof
  architecture.md    components, what each owns and calls, who owns which state
  designs/<flow>.md  one flow step by step, with its failures and retries
  verification.md    which claims are proven, by what, and which are not
  decisions/         decision records, if the repository has no place for them yet
```

Merge short pages. A small repository may need only an index, invariants and architecture, next to the glossary and decision records it already has.

## Index

One paragraph on what the system is. The reading order. The revision and date of the reading, and the part of the repository read. The main sources and the open questions. For an external repository, say this is an independent reading, not its official documentation.

## Product

Who uses it, the problem, the main journey and when it is complete. Keep goals a source states apart from goals you infer. For an existing repository, call recovered behavior a behavior contract, not an approved specification. For each important requirement: an ID, the statement, its source, a scenario (input and visible result), its status today (present, partial, absent, not examined), and links to its rule, design and proof.

## Domain

Each term's meaning, identity, states and transitions, and where the vocabulary is ambiguous. If the repository has a glossary, link it and add only what is missing; don't start a second one. Link a state model (a statechart) that lives elsewhere; don't copy it. Keep business concepts apart from storage tables and library classes.

## Invariants

For each rule: an ID, the statement, its scope, its source, its owner, the enforcement point, the proof, and any exceptions the source allows. A rule with no enforcement is a gap. Keep product rules (a denied request never runs) apart from code conventions (how files are named).

## Architecture

Actors, external services and components; what each owns and calls; who owns the authoritative state; where in the source each boundary lives. A package list is not an architecture. Give the reason for a boundary only when a source gives it, or label it inferred.

## Designs and specs

A design follows one concrete journey through input, checks, state, work, output and completion, with the failures, retries and recovery the code handles, and marks edge cases not examined. A technical spec for one capability gives inputs, outputs, validation, errors and state effects; link an existing schema rather than copying it.

## Verification and risk

Map requirements and rules to tests or observed results, and say whether each was read or run. Describe risks where data or authority crosses a boundary: who acts, what can fail, the control, and what is uncertain. Documentation alone does not show that a system is secure or reliable.

## Plans

Only when asked for or already documented. Keep future work apart from the description of today. Link each step to a requirement or open question, and name the evidence that will show it is done.
