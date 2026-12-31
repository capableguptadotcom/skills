---
name: sharpen-prompt
description: Rewrites a task prompt to be deeper, not bigger - names what an expert would do that the prompt leaves out, the raw material to start from, the methods, and a check that could prove the result wrong, then gives one copy-ready prompt with the same scope. Not for shortening or polishing the wording. Does not carry out the task. Invoke by name.
disable-model-invocation: true
---

# Sharpen a prompt

The user wants a deeper version of a task, not a bigger one. Someone else, often another agent, will carry it out.

Use the prompt the user gave or pointed to; if there is none, ask for it and stop. Note its deliverable, audience and permissions, such as "plan only". Before answering, look in this workspace for the code, data or documents the task is about, even when the prompt names none, and note what is there. Don't start the task.

Then answer four questions, each specific to this task (no generic advice like "be thorough"):

1. What would a top professional in this field do here that the user isn't asking for?
2. What is the rawest material they would start from, instead of what has already been digested for the user? Say which of it you can actually see here and which is missing.
3. Which specific methods and tools would they use?
4. For each part of the result, what other than you or the user would show it is right, and what result would show it is wrong? If the task chooses between options, fix the measure and the deciding rule before anything runs: the result that picks each option, the smallest difference that counts, and what to do if the result is too close to call.

Then rewrite the prompt to ask for exactly that, as one fenced block someone can run without this conversation: same deliverable, same audience, same permissions, nothing added. Name the inputs, the assumptions and the missing inputs, and tell whoever runs it to report a missing input and how it limits confidence rather than fill the gap. If the task is already narrow and checkable, say so and change only a line or two.

Don't do the task, run it or edit files unless the user also asks for that.
