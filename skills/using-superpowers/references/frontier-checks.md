# Choosing checks in frontier

Only for `effective_profile=frontier` as resolved by `using-superpowers`.
Keep the original full rules when unresolved or high risk. Preserve user,
project and agreed acceptance requirements, including independent reruns.

## Choose TDD per task, before editing

Prefer TDD for complex logic, reproducible bugs, state machines and protocol
conversions. Require it when the user, project or approved task does. For
mechanical or config edits, sufficient existing coverage or no practical
automated test seam, choose direct verification where appropriate. Either
way, verify the result. Claim a regression test catches the bug only with
observed red/green.

## Scope follows impact, independently of TDD

- Mechanical edits — inspect diff, format and references. Check consumers
  if generated, parsed, compiled or runtime inputs change.
- Local fix — reproduce, confirm the fix and check neighboring boundaries.
- Module logic — check affected behavior, call chains and module tests.
- Shared logic — follow callers across modules, check contracts and relevant
  integrations. Check interacting paths on the actual combined tree.

A file deliverable does not limit testing. Respect an explicit test limit
and disclose any unmet requirements. Expand to a **full suite** only when:

1. Required by the user or applicable project, CI, merge or release rules.
2. Impact is broad or uncertain and the suite closes a material gap.
3. Focused results suggest a systemic regression requiring broader coverage.

Name the scope (module, repository or integration suite) and any gaps.

## Decide what still needs to run

Apply [verification-before-completion](../../verification-before-completion/SKILL.md).
Across stages, sessions and handoffs of the same task, compare raw results
with the actual changes. A commit or summary alone neither proves nor
invalidates them. Reuse matching evidence. Recheck affected gaps if inputs
change or results are missing or contradictory. Use current observations
for live state.

Fix regressions you introduced within scope and verify again. For a baseline
failure proven unrelated, report its name, evidence and impact without
expanding the fix. If attribution is unknown, investigate minimally and
retain uncertainty. For blocked checks, report what remains unverified.
A failed, skipped or blocked required gate stays unmet.
