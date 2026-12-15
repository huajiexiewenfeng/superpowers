---
name: executing-plans
description: Use when executing an implementation plan in the current session as the implementer yourself — your human partner chose inline execution, or no subagent tool is available
---

# Executing Plans

Execute the plan yourself, task by task, in this session: no implementer
subagent per task, no reviewer per task. One fresh-context review of the
whole branch at the end.

**Why inline:** Subagent-driven development pays for a fresh implementer
and a fresh reviewer on every task, each re-reading the codebase from zero.
Inline execution pays for one context (yours) plus one reviewer at the end.
What it gives up is a fresh context per task and a second pair of eyes per
task. This skill keeps what those two things bought, by other means: the
brief is the spec, the ledger is your memory, checks gate each task, and
the final reviewer is the second pair of eyes.

**Core principle:** Follow the plan, verify each step and leave a record
that survives compaction. Only for `effective_profile=frontier`, use
[frontier checks](../using-superpowers/references/frontier-checks.md) for
per-task TDD and test scope. Otherwise keep full requirements.

**Narration:** between tool calls, narrate at most one short line — the
ledger and the tool results carry the record.

**Continuous execution:** Continue authorized tasks without routine check-ins.
In `effective_profile=frontier`, honor the user or authorized Manager and the assigned executor and method.
Confirm the repository, revision, scope, dependencies and acceptance still match.
If new evidence changes the goal, scope, key design, permissions or acceptance,
a Worker pauses the affected part, reports to the Manager and continues unaffected authorized work.
The Manager resolves delegated decisions and escalates the rest to the user.
An independent implementer asks the user directly for material decisions.

**Rulings.** Resolve routine conflicts and plan defects within that authority.
Follow the spec. Record each deviation as
`Ruling: <what you decided> — <why> — <what it costs if wrong>` in the ledger.

Keep all four safety stops in every profile. Ask before an irreversible or destructive
operation, a security-sensitive action, an external effect requiring approval
(merge, shared push, publish), or acting on a plan with no reliable path forward.

## When to Use

In frontier, require an executable written plan and authorized inline work.
Reuse a compatible plan from the current assignment. A plan or a missing
tool alone cannot select the executor or override a required review.
Keep tasks mostly independent. For full or unresolved profiles, retain
the selection rules below within the authorized assignment.

- You have a plan from superpowers:writing-plans and your human partner
  chose inline execution at the handoff.
- Your harness has no subagent tool (see the per-platform references in
  `../using-superpowers/references/`). Never fabricate a dispatch; run
  the plan here.
- Tasks are mostly independent — the same precondition as
  superpowers:subagent-driven-development.

A fully specified plan makes inline execution transcription plus testing:
it runs well on a mid-tier session model, and the one place the most
capable model earns its cost is the final review, which this skill
dispatches separately. Explain the tradeoff only when choosing an approach.

When free to choose, prefer superpowers:subagent-driven-development when your human partner
wants a review gate on every task, or when the plan is long enough that
its later tasks would run on a compacted context. Inline execution over a
long plan still works — the ledger is what makes it recoverable — but the
last tasks get the least of you.

## The Process

```dot
digraph process {
    node [shape=box];
    setup [label="Workspace, ledger, plan, spec, pre-flight"];
    start [label="task-start: read brief and BASE"];
    work [label="Follow steps and selected TDD rules"];
    ready [shape=diamond label="Pre-commit checks match Expected?"];
    resolve [label="Rule and ledger plan errors, debug code errors"];
    commit [label="Complete planned commits"];
    run [label="task-done runs final check and records success"];
    done [shape=diamond label="Output, ledger and completion contract verified?"];
    next [shape=diamond label="Mark todo complete. More tasks?"];
    review [label="Whole-branch review, fresh reviewer if available"];
    fixes [label="Re-grade, verify Critical/Important fixes in one pass, ledger minors"];
    finish [label="After clean review, preserve evidence and clean plan workspace"];
    handoff [label="Use superpowers:finishing-a-development-branch" style=filled fillcolor=lightgreen];

    setup -> start -> work -> ready;
    ready -> resolve [label="no"];
    resolve -> work;
    ready -> commit [label="yes"];
    commit -> run -> done;
    done -> resolve [label="no"];
    done -> next [label="yes"];
    next -> start [label="yes"];
    next -> review [label="no"];
    review -> fixes -> finish -> handoff;
}
```

## Setup

Ensure the work happens in an isolated workspace: use
superpowers:using-git-worktrees to create one or verify the existing one.
Never start implementation on a main/master branch without your human
partner's explicit consent.

Conversation memory does not survive compaction. An inline executor that
loses its place re-implements tasks whose commits already exist — the same
failure as a controller re-dispatching them, paid for in your own context.
Track progress in a ledger file, not only in todos. Harness todos are a
live view; the ledger is the record.

The workspace and ledger are shared with superpowers:subagent-driven-development
— same directory, same format — so a plan can change executors mid-flight
and the new one resumes from the same ledger.

- Each plan owns a workspace: at skill start, run
  `../subagent-driven-development/scripts/sdd-workspace PLAN_FILE` by its
  absolute path, from the working tree you're executing in — it
  prints the plan's git-ignored directory
  (`<repo-root>/.superpowers/sdd/<plan-basename>/`), home to every
  artifact for THIS plan: ledger, briefs, review packages. Another plan's
  directory is never yours to read or write.
- Check for this plan's ledger at `<workspace>/progress.md`. If its first
  line names your plan file, resume at the first unfinished task.
  Check `Task <N>: complete` entries against the commits and any rulings.
  Do not redo completed work. Recheck affected gaps if inputs changed
  or evidence is missing or contradicted. A missing entry after a commit
  may mean only the final run remains. Check `git log` before committing
  again. A ledger whose first line names a different plan file is
  another plan's progress: leave it and start your own, fresh.
- Create the ledger with its identity as the first line:
  `# SDD ledger — plan: <plan file path>`.
- `git clean -fdx` will destroy the workspace (it's git-ignored scratch);
  if that happens, recover from `git log`.

Read the plan once, note its context and Global Constraints, and create a
todo per task. If the plan names a Spec, read that too: the spec is the
authority the plan argues from, and conflicts inside the plan resolve
against it. A plan with no reachable spec gets a ledger note saying so —
rulings made without one are provisional.

**REQUIRED SUB-SKILL:** In full, load superpowers:test-driven-development
before Task 1 and apply it throughout. In frontier, load it before implementing
any task with selected or required TDD. Honor the brief's explicit steps.

Before Task 1, scan the plan for conflicts between tasks. The plan's
Interfaces blocks tell you where to look: for every task that consumes
what an earlier task produces, one ledger row — the two tasks, what one
produces against what the other consumes, and what you found. Tasks that
share nothing get no row; a plan whose tasks share nothing gets the single
line `Pre-flight: no shared interfaces`. Resolve in-scope conflicts against
the spec and record rulings beside their rows. Escalate material changes
as above. Check each task's own text when reading its brief.

## The Task Loop

Everything you print, and every tool result, stays resident in your
context for the rest of the session. Redirect long test output to a file
in the workspace and read its tail; read a brief, not the whole plan.

### 1. Take the task

- Run this skill's `scripts/task-start PLAN_FILE N` by its absolute path,
  from the working tree you're executing in. It prints the brief
  path and BASE (the commit the task's range is cut from) in one call.
  Read the brief for every task, including ones you remember from setup:
  what you remember is a summary, the brief has the exact values,
  signatures, and test cases.
- Mark the task's todo in_progress.

Record rulings alongside the work. Leave completion entries to `task-done`.

### 2. Work the steps

For TDD, watch the test fail for the intended reason before implementing,
then make it pass. Keep reproduction, RED/GREEN, debugging, pre-commit
gates and explicitly required reruns in order.

**Frontier:** Reserve the final required test for Step 4 after planned
commits. `task-done` runs it. Do not pre-run the same command on unchanged
final inputs just to check it before recording. If an earlier run is
independently required, keep both. Full runs every planned step as written.

For each command, compare real output with `Expected:` at its scheduled
step. In frontier, reuse valid evidence under superpowers:verification-before-completion
across sessions and handoffs except where an actual run is required. Three outcomes:

- **Matches.** Next step.
- **The code is wrong.** Use superpowers:systematic-debugging. Find the
  cause; never patch the symptom to make the step's output match.
- **The plan is wrong** — a step contradicts the spec, an interface from an
  earlier task doesn't match what this task consumes, a command that
  cannot work. For routine corrections within scope, make the smallest change that satisfies the spec, ledger
  it as `Task <N>: Ruling: <finding> — <what you decided and why>`, and
  continue. The ruling is carried, not remembered: later tasks that touch
  the same interface read it from the ledger.

Commit as the plan's commit steps say. A task that spans several commits
is fine; BASE is what the review range is cut from, never `HEAD~1`.

### 3. The completion contract

Before Step 4, verify the working tree, BASE, planned commits and command.
Check every earlier `Expected:` against actual output and ledger a `Ruling:`
for each deviation. Full requires observing every named test in this
session. Frontier may reuse valid raw results for earlier checks. Neither
profile can substitute external results, a no-op or a hand-written entry
for the final run. Leave the task open if a prerequisite is unmet.

### 4. Complete the task

Run this skill's `scripts/task-done PLAN_FILE N BASE -- <test command>`
by its absolute path, from the working tree you're executing in, with the test command the brief names for the whole task. It runs the
tests, keeps the full output in the workspace, prints the tail, and — only
if they pass — appends the completion line to the ledger:

`Task <N>: complete (commits <base7>..<head7>, tests: <command> → <result>)`

A failing run records nothing. Diagnose, fix within scope and retry
with the original BASE. On exit zero the script records automatically.
Inspect `task-${n}-tests.log` in the workspace against the final `Expected:`
and check the recorded range and tree. If the wrong tests ran, inputs
changed during the run or output conflicts, correct that task's erroneous
completion line to a `Ruling:` explaining the gap. Resolve it and rerun
through `task-done` before proceeding.
**REQUIRED SUB-SKILL:** Apply superpowers:verification-before-completion.
Only mark the todo complete once all required checks and the record agree.

## Final Review

Run `../subagent-driven-development/scripts/review-package PLAN_FILE MERGE_BASE HEAD`
by its absolute path, from the working tree you're executing in (MERGE_BASE = the commit the branch started from, e.g.
`git merge-base main HEAD`) and review from the file it prints.

**Managed review:** If delegation belongs to the Manager, submit the package
through the assigned channel for fresh review. Wait for the result. Never
substitute self-review for required independent approval.

**With a subagent tool and authority to dispatch:** dispatch the reviewer on the most capable
available model — the whole-branch review is a judgment task — using
superpowers:requesting-code-review's
[code-reviewer.md](../requesting-code-review/code-reviewer.md), with the
package path, the plan and spec paths, the plan's Review Focus section
verbatim if it has one (the input classes and failure modes the plan's
tests do not exercise — the reviewer checks each deliberately), and a
pointer to the ledger's `Ruling:` lines so it can weigh the calls you
made. Specify the model
explicitly; an omitted model inherits the session's, which may not be the
most capable. This is the one fresh context the whole run buys. Do not
skip it, and do not replace it with your own read of the diff.

**Without a subagent tool:** read code-reviewer.md and perform that review
yourself against the package, as a separate pass after the last task's
ledger line. Write `Final review: self-review (no subagent tool)` to the
ledger, and say so in your final message: a self-review by the author is
weaker than a fresh reviewer, and your human partner decides whether that
is enough before merge.

Sort the findings before you act on any of them. The reviewer's severity
labels are advice; the gate is yours. Its "Declined to judge" list is
yours too: every line there is a ruling you make and ledger, exactly like
a plan conflict — `Final: Ruling: <behavior the reviewer set aside> —
<what a reasonable person using this software gets, and why that stands
or why it is now a finding> — <cost if wrong>`. Re-grade first, by effect: the
spec is a vision document, and a finding's grade is what a reasonable
person using this software gets if it ships, not whether the spec names
the input that triggers it — a reviewer who set a finding at Minor
because the spec was silent has graded the spec, not the effect. Then:

- **Critical and Important** enter the fix pass.
- **Minor** goes to the ledger as `Final: minor (deferred): <one-liner>`
  and to your final message under "Deferred minors". Minors never enter
  the fix pass, and never become rulings — a ruling is a decision about a
  conflict, not a note that you declined a polish suggestion.

Fix the Critical and Important findings yourself in ONE pass. No second review.

- **Frontier:** Apply the same TDD choice and scope rules to each fix.
  Verify the original failure, affected callers and interactions on the
  final tree. Record actual evidence, failures and gaps in the ledger.
  Recheck only affected or missing evidence, plus mandated reruns.
- **Full:** For each fix write the test that reproduces the finding, watch it
  fail, make it pass, then run the whole suite. Record each in the ledger as
  `Final: fixed <finding> — <test name> RED→GREEN, suite <N>/<N>`.
  Require a failing test first and a green suite to finish the pass.

A finding you decide not to fix is a ruling — `Final: Ruling: <finding> —
<why the code stands> — <cost if wrong>` — and reaches your human partner
in the rulings list. There is no second fix pass.

## Finish

Before you delete anything, collect every ledger line containing
`Ruling:` into your final message under "Rulings I made", in the order you
made them, each with what it costs if wrong, and every `minor (deferred)`
line under "Deferred minors". Both lists are exhaustive. Your final
message is the only place the decisions you took on your human partner's
behalf — and the findings you chose not to act on — reach them.

Retain any raw results or accessible references needed for handoff before
cleanup. When the final review is clean and its fixes are committed, delete this
plan's workspace directory — the git history is the record now. Sibling
directories belong to other plans; leave them alone.

Use superpowers:finishing-a-development-branch when responsible for branch
integration. A managed Worker submits through the assigned channel and
leaves acceptance to the Manager.

## Common Rationalizations

| Excuse | Reality |
|--------|---------|
| "I remember what Task N says" | You remember a summary. The brief has the exact values. Read it. |
| "The plan's code is right, skip RED" | For TDD, observe the right failure before editing. |
| "I'll test only at the end" | Keep required intermediate checks. Reserve only the final run for task-done. |
| "The plan is wrong here, I'll just do the right thing" | Ledger routine corrections. Escalate decisions outside your authority. |
| "I'll write the ledger lines after a few tasks" | Finish each task with task-done before starting the next. |
| "Let me check in before the next task" | Continue within authority. Preserve safety stops and required approvals. |
| "I read my own diff carefully; the final reviewer is redundant" | Same author, same blind spots. The reviewer is the only fresh context this run buys. |
| "Tests should pass, the change was trivial" | "Should" is not evidence. The contract requires the command and its output. |
| "Subagents are slow and expensive, I'll skip the final review too" | Inline already removed the per-task reviewers. One review of the whole branch is the floor, not the ceiling. |
| "The reviewer said Minor, so it's Minor" | The label graded the spec's silence. Grade what the person gets. Re-grade, then gate. |
| "The fix is obvious" | Verify even small fixes. Preserve mandatory TDD and required suites. |
| "I'll fix the minors too while I'm in there" | Ledger them. Your partner decides. |
