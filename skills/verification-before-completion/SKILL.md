---
name: verification-before-completion
description: Use before claiming work is complete, fixed or passing, or when assessing whether existing verification evidence supports a commit, handoff or delivery.
---

# Verification Before Completion

Claims require observed evidence for the exact result being claimed. Confidence,
an agent's success report, or a plan to run checks is not verification.

## Evidence validity, not message freshness

Reuse an observed successful check when its exact artifact/revision, relevant
inputs, configuration and environment still match the claim, and no unresolved
failure or contradictory evidence has appeared. Cite the actual command/result
or retained evidence. A new message, reading this Skill, writing delivery notes,
or preparing a final response does not by itself invalidate that evidence.

If relevant code, dependencies, configuration, artifact contents or environment
changed after the check, repeat the affected checks. When continuity cannot be
established, inspect the smallest relevant evidence or rerun that check; disclose
remaining uncertainty. Mutable service health or remote state needs an observation
appropriate to the claim's time. An old success cannot prove current live health.

## Before a completion claim

1. Identify the claim and the required evidence within the task's acceptance scope.
2. Inspect existing results, including exit status, failures and tested scope.
3. Establish whether those results still apply. Run missing or invalidated checks;
   do not repeat valid checks merely for ceremony.
4. Report what the evidence supports, plus relevant failures, skips and gaps.
   Partial verification supports only a partial claim.

## Match checks to the work

| Claim | Evidence required |
| --- | --- |
| Tests passed | Actual test result with scope and no failures; not a build result |
| Build succeeded | Successful build result for the claimed inputs/artifact |
| Bug fixed | Check reproducing the original failure and passing after the change |
| Regression test catches the bug | Observed red/green behavior, not merely a passing test |
| Work accepted | Requirements checked and the designated reviewer's decision |

For an ordinary local test-image packaging request, check build/export success,
the nonempty output artifact, and the intended image and archive name/version.
Check explicitly requested platform/configuration once. Use a hash comparison
when copy integrity or the delivery contract requires it; reuse the result for
unchanged artifacts. Do not add unrelated business tests or deployments solely
because the artifact is a container image. Production, security-sensitive and
explicitly mandated gates remain in force.

## Handoffs and review

Inspect another agent's actual changes and evidence rather than trusting its
conclusion. Independent review does not require rerunning every command: inspect
the evidence, then verify affected gaps or risks. Preserve explicit independent
test requirements and designated acceptance ownership.

Once an authorized deliverable is ready and the applicable checks pass, expose
its exact path/version promptly. Separate artifact readiness from submission,
notification and acceptance. Pending administrative handoff need not conceal a
ready artifact, but an approval-gated artifact must not be described as approved
or authorized for deployment.

Do not claim tests passed when they were skipped, hide failed checks, reuse
evidence from different inputs, or treat time pressure as proof of correctness.
