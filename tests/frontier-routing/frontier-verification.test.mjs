import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = path => readFileSync(new URL('../../skills/' + path, import.meta.url), 'utf8')
  .replace(/\s+/g, ' ');
const skill = name => read(name + '/SKILL.md');
const tdd = skill('test-driven-development');
const plan = skill('writing-plans');
const inline = skill('executing-plans');
const parallel = skill('dispatching-parallel-agents');
const finish = skill('finishing-a-development-branch');

test('frontier continues only authorized work and preserves full review and method selection', () => {
  const handoff = plan.split('## Execution Handoff')[1];
  const [frontier, full] = handoff.split('### Full and unresolved profiles');
  assert.match(frontier, /effective_profile=frontier/);
  assert.match(frontier, /design approval.*plan-only/i);
  assert.match(frontier, /review first.*independent approval/i);
  assert.match(frontier, /execution authority.*without.*confirmation/i);
  assert.match(frontier, /assigned executor.*method/i);
  assert.match(full, /wait for that review before implementation/);
  assert.match(full, /choose an execution method before implementation/);
});

test('frontier retains role boundaries and escalates material changes in inline work', () => {
  assert.match(plan, /reuse.*executable plan/i);
  assert.match(plan, /no written plan/i);
  assert.match(inline, /authorized Manager.*assigned/i);
  assert.match(inline, /Worker.*affected.*unaffected/);
  assert.doesNotMatch(inline, /Four things stop you, and only these/);
});

test('workflow skills use one scoped policy only under the effective frontier profile', () => {
  for (const text of [tdd, plan, inline, parallel, finish]) {
    assert.match(text, /effective_profile=frontier/);
    assert.ok(text.includes('(../using-superpowers/references/frontier-checks.md)'));
  }
  const policy = read('using-superpowers/references/frontier-checks.md');
  assert.match(policy, /explicit test limit/i);
  assert.match(policy, /required by .*merge.*release/i);
  assert.match(policy, /broad or uncertain.*gap/i);
  assert.match(policy, /systemic regression/i);
  assert.match(policy, /baseline.*unrelated.*evidence/i);
  assert.match(policy, /unknown.*investigate/i);
  assert.match(policy, /blocked.*gate/i);
  assert.match(policy, /verification-before-completion/);
});

test('a frontier subagent receives the scoped checks while a legacy dispatch keeps the suite', () => {
  const prompt = read('subagent-driven-development/implementer-prompt.md');
  assert.ok(prompt.includes('(../using-superpowers/references/frontier-checks.md)'));
  assert.match(prompt, /effective_profile=frontier.*[Cc]ontext/);
  assert.match(prompt, /[Ff]rontier.*existing coverage.*required checks/);
  assert.match(prompt, /[Ff]ull.*unresolved.*full suite once before committing/);
  assert.match(prompt, /[Rr]eport.*command.*output/);
  assert.doesNotMatch(prompt, /task-done/);
  const review = read('subagent-driven-development/task-reviewer-prompt.md');
  assert.match(review, /actual results against the diff.*RED\/GREEN evidence when TDD was selected or required/);
  assert.match(review, /Do not re-run the suite/);
});

test('frontier separates TDD choice from scope while retaining strict red and full defaults', () => {
  assert.match(tdd, /effective_profile=frontier.*existing.*without permission/i);
  assert.match(tdd, /[Ff]ull.*\*\*Always:\*\*.*New features.*Bug fixes.*Refactoring.*Behavior changes/);
  assert.match(tdd, /[Ff]ull.*run the project's test command/);
  assert.match(tdd, /Watched each test fail before implementing/);
  assert.match(plan, /without TDD.*existing/i);
  assert.match(plan, /[Ff]ull.*Write the failing test.*Run test to verify it fails/);
  assert.match(inline, /[Ff]ull.*before Task 1/);
  assert.match(inline, /Critical and Important.*[Ff]rontier.*[Ff]ull.*run the whole suite/);
  assert.doesNotMatch(inline, /steps are already in RED-GREEN order/);
});

test('inline planning and execution agree on one real final run after the planned commits', () => {
  for (const text of [plan, inline]) {
    assert.match(text, /after (?:the )?planned commits.*task-done/i);
    assert.match(text, /do not pre-run/i);
    assert.match(text, /pre-commit/i);
  }
  assert.match(inline, /task-done PLAN_FILE N BASE -- <test command>/);
  assert.match(inline, /task-\$\{n\}-tests\.log/);
  assert.match(inline, /no-op/i);
  assert.match(inline, /failing run records nothing/i);
  assert.doesNotMatch(inline, /evidence in this session|Before a task's ledger line/);
});

test('integrate on the resulting tree, preserve full and stop at unmet gates', () => {
  assert.match(parallel, /[Ff]rontier.*raw.*integrated tree/);
  assert.match(parallel, /[Ff]ull.*run (?:the )?full test suite/i);
  assert.match(finish, /[Ff]rontier.*prior session.*required.*stop/i);
  assert.match(finish, /[Ff]ull.*Run the project's full test suite/);
  assert.match(finish, /merged result.*[Ff]rontier.*affected.*[Ff]ull/i);
  assert.doesNotMatch(finish, /Tests passed earlier this session.*Run the suite on the tree/);
});
