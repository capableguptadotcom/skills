---
name: deepen-prompt
description: Rewrites a task prompt to be deeper, not bigger - names what an expert would do that the prompt leaves out, the raw material to start from, the methods, and a check that could prove the result wrong, then gives one copy-ready prompt with the same scope. Does not carry out the task. Invoke by name.
disable-model-invocation: true
---

# Deepen a prompt

This skill does one thing: it rewrites a task so the result rests on better evidence and a check that could fail, while the task stays the same size. Someone else, often another agent, will carry the prompt out.

1. **Find the task and its edges.** Use the prompt the user gave or pointed to; if there is none, ask for it and stop. Note its objective, deliverable, audience, constraints and permissions, such as "plan only" or "don't fix anything". *Done when* you can state the deliverable in one sentence.
2. **Look at what the task is about.** If it concerns this workspace, open what it names: code, tests, data, documents. Note which inputs exist here and which would have to be obtained. Read enough to anchor the rewrite, and don't start the task. *Done when* every input you will name is a path you saw or is marked as missing.
3. **Write four observations**, one to three sentences each, specific to this task:
   1. **Professional move:** the one thing a top practitioner would do here that the prompt leaves out, inside the same objective.
   2. **Raw material:** the source closest to what actually happened (records, code, measurements, transcripts) instead of a summary or someone's conclusion. Say what is here and what is missing.
   3. **Methods:** the specific techniques or tools that turn that material into the result, and what each adds. Only what the task's size warrants.
   4. **Independent check:** for each part of the deliverable, evidence other than your agreement or the user's that would show it is right: a test that can fail, a measurement someone else can repeat, an external standard, a named reviewer. Say what passing looks like and what would disprove it. For subjective work, use explicit criteria or audience evidence. When the task chooses between options, the check is a decision rule fixed before anything runs: the measure, the result that picks each option, the smallest difference that counts, and what to do when the result is too close or too small to call.

   *Done when* no line would fit a different task. Delete "be thorough", "cite sources" and the like.
4. **Write one copy-ready prompt** in a single fenced block. Keep the original task, deliverable, audience and constraints. Add the inputs, methods and acceptance criteria from step 3, the assumptions, and the missing inputs, with an instruction to report a missing input and how it limits confidence rather than fill the gap. *Done when* it asks for no deliverable, audience or permission the original did not, and makes sense without this conversation.
5. **Scale it.** A narrow task that already names its own check needs a line or two of change, and saying so is the right answer. More length, steps or research are not depth.

Don't carry out the task, run it or edit files unless the user also asks for that.
