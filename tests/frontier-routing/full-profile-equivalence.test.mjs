import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import test from 'node:test';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const casesPath = resolve(repoRoot, 'tests/frontier-routing/routing-cases.json');
const routerPath = resolve(repoRoot, 'skills/using-superpowers/references/frontier-routing.md');
const skillPath = resolve(repoRoot, 'skills/using-superpowers/SKILL.md');
const inventoryPath = resolve(repoRoot, 'docs/superpowers/evals/bootstrap-entrypoints.json');

async function sha256(relativePath) {
  const bytes = await readFile(resolve(repoRoot, relativePath));
  return createHash('sha256').update(bytes).digest('hex');
}

async function readJson(path) {
  return JSON.parse(await readFile(path, 'utf8'));
}

test('full profile is anchored to the exact v6.1.1 using-superpowers baseline', async () => {
  const policy = await readJson(casesPath);
  const baseline = policy.full_profile_equivalence;
  const fixtureText = await readFile(resolve(repoRoot, baseline.baseline_fixture), 'utf8');

  assert.equal(await sha256(baseline.baseline_fixture), baseline.baseline_sha256);
  for (const selector of baseline.mandatory_rule_selectors) {
    assert.ok(fixtureText.includes(selector), `v6.1.1 fixture is missing: ${selector}`);
  }
});

test('full compatibility section preserves routing, checklist, and representative workflow semantics', async () => {
  const [policy, router] = await Promise.all([
    readJson(casesPath),
    readFile(routerPath, 'utf8'),
  ]);

  for (const selector of policy.full_profile_equivalence.mandatory_rule_selectors) {
    assert.ok(router.includes(selector), `full profile compatibility rule is missing: ${selector}`);
  }
  for (const line of policy.full_profile_equivalence.exact_rule_lines) {
    assert.ok(router.includes(line), `full profile exact rule drifted: ${line}`);
  }

  for (const route of policy.full_profile_equivalence.representative_routes) {
    assert.ok(router.includes(route.trigger), `${route.id}: full route trigger is missing`);
    for (const skill of route.expected_order) {
      assert.ok(router.includes(skill), `${route.id}: expected ${skill} in full compatibility mapping`);
    }
  }
});

test('downstream workflow skills match the reviewed fork sources including frontier verification', async () => {
  const expected = {
    'skills/brainstorming/SKILL.md': '19fee41fb4e4375d88b76155c7a4f2d73aebdf34175458fbf21eda973fa5bfe6',
    'skills/writing-plans/SKILL.md': '8124c0b3aac4cd02bedf40ae7f2803794d5c64bb229ab57571fcfda4eec152a1',
    'skills/test-driven-development/SKILL.md': '4645d8d9bf47c533638703c07c2ff0ad465926a9edfea30448d9404e33a5d5be',
    'skills/systematic-debugging/SKILL.md': '51c6435d98c83c42c96ba7c35725a0b2c376cd487fb1a4e6bd0ddbe7e33ef202',
    'skills/requesting-code-review/SKILL.md': '2180e14a448e9410bec88e6646a2d1f0ce7fdd58de27388c1e052e929679d2bc',
    'skills/receiving-code-review/SKILL.md': '091df1629510af1b92fc4abd6f96732ebedb4cb2c0f3457e8f2740b0504a2438',
    'skills/verification-before-completion/SKILL.md': '104eb674f1f3c3e27183b90f0facef90bc95afe14e55e37fcd25bc6305799da9',
  };

  for (const [path, hash] of Object.entries(expected)) {
    assert.equal(await sha256(path), hash, `Downstream skill source drift: ${path}`);
  }
});

test('bootstrap entrypoint loading shapes remain explicit after the router source changes', async () => {
  const inventory = await readJson(inventoryPath);
  const byId = new Map(inventory.entrypoints.map((entry) => [entry.id, entry]));

  assert.equal(await sha256(inventory.canonical_bootstrap_source.path), inventory.canonical_bootstrap_source.sha256);
  assert.equal(byId.get('claude-code-session-start').loading_shape, 'full_skill_with_frontmatter');
  assert.equal(byId.get('cursor-session-start').loading_shape, 'full_skill_with_frontmatter');
  assert.equal(byId.get('opencode-first-user-message').loading_shape, 'body_without_frontmatter');
  assert.equal(byId.get('pi-session-context').loading_shape, 'body_without_frontmatter');
  assert.equal(byId.get('kimi-native-session-start').loading_shape, 'native_skill_loading');
  assert.equal(byId.get('codex-native-discovery').loading_shape, 'native_skill_discovery_no_bootstrap');
  assert.equal(byId.get('gemini-context').support_status, 'supported');
});

test('OpenCode marker prevents duplicate injection when transformed messages are reused', async () => {
  const pluginPath = resolve(repoRoot, '.opencode/plugins/superpowers.js');
  const mod = await import(pathToFileURL(pluginPath).href + `?dedup=${Date.now()}`);
  const plugin = await mod.SuperpowersPlugin({ client: {}, directory: repoRoot });
  const transform = plugin['experimental.chat.messages.transform'];
  const output = {
    messages: [{
      info: { role: 'user' },
      parts: [{ type: 'text', text: 'Reuse this transformed message array.' }],
    }],
  };

  await transform({}, output);
  await transform({}, output);

  const bootstrapParts = output.messages[0].parts.filter(
    (part) => part.type === 'text' && part.text.includes('EXTREMELY_IMPORTANT'),
  );
  assert.equal(bootstrapParts.length, 1);
  assert.match(bootstrapParts[0].text, /requested_profile/);
  assert.match(bootstrapParts[0].text, /references\/frontier-routing\.md/);
});

test('thin Skill retains subagent, platform, and user-authority compatibility controls', async () => {
  const skill = await readFile(skillPath, 'utf8');

  assert.match(skill, /<SUBAGENT-STOP>/);
  assert.match(skill, /references\/codex-tools\.md/);
  assert.match(skill, /references\/pi-tools\.md/);
  assert.match(skill, /references\/antigravity-tools\.md/);
  assert.match(skill, /User instructions .* take precedence over skills/);
});
