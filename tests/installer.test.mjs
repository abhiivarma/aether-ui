import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, mkdir, readdir, symlink, rm, lstat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { install, skillNames } from '../bin/aether.mjs';

async function fixture(t) {
  const dir = await mkdtemp(path.join(tmpdir(), 'aether-test-'));
  // Only remove the exact directory created by mkdtemp; never a computed project root.
  t.after(async () => { assert.equal(path.dirname(path.resolve(dir)), path.resolve(tmpdir())); assert.ok(path.basename(dir).startsWith('aether-test-')); await rm(dir, { recursive: true, force: true }); });
  return dir;
}
test('dry run leaves an existing empty project untouched', async t => {
  const cwd = await fixture(t);
  const plan = await install({ command: 'init', cwd, dryRun: true });
  assert.equal(plan.length, 5); assert.deepEqual(await readdir(cwd), []);
});
test('installs original source, license and eight skills; repeats without changes', async t => {
  const cwd = await fixture(t);
  await writeFile(path.join(cwd, 'CLAUDE.md'), 'Keep these project instructions');
  const first = await install({ command: 'init', cwd });
  assert.ok(first.every(item => item.action === 'create'));
  const repeat = await install({ command: 'init', cwd });
  assert.ok(repeat.every(item => item.action === 'unchanged'));
  await install({ command: 'skills', selection: '--all', cwd });
  assert.equal((await readdir(path.join(cwd, '.claude/skills'))).length, 8);
  for (const name of skillNames) {
    assert.match(await readFile(path.join(cwd, '.claude/skills', name, 'SKILL.md'), 'utf8'), new RegExp(`name: ${name}`));
    assert.match(await readFile(path.join(cwd, '.claude/skills', name, 'LICENSE'), 'utf8'), /MIT License/);
  }
  assert.equal(await readFile(path.join(cwd, 'CLAUDE.md'), 'utf8'), 'Keep these project instructions');
});
test('preflights all files before writes and refuses to overwrite edited source', async t => {
  const cwd = await fixture(t);
  await writeFile(path.join(cwd, 'aether.config.json'), 'user-owned');
  await assert.rejects(install({ command: 'init', cwd }), /Conflict/);
  assert.deepEqual(await readdir(cwd), ['aether.config.json']);
  assert.equal(await readFile(path.join(cwd, 'aether.config.json'), 'utf8'), 'user-owned');
});
test('rejects a directory at a planned file destination', async t => {
  const cwd = await fixture(t);
  await mkdir(path.join(cwd, 'src/aether/components.tsx'), { recursive: true });
  await assert.rejects(install({ command: 'init', cwd }), /Conflict/);
  await assert.rejects(lstat(path.join(cwd, 'aether.config.json')), { code: 'ENOENT' });
});
test('rejects junction ancestors and a linked root without writing outside', async t => {
  const cwd = await fixture(t); const outside = await fixture(t);
  await symlink(outside, path.join(cwd, 'src'), process.platform === 'win32' ? 'junction' : 'dir');
  await assert.rejects(install({ command: 'init', cwd }), /Linked/);
  await assert.rejects(install({ command: 'init', cwd: path.join(cwd, 'src') }), /Linked/);
  assert.deepEqual(await readdir(outside), []);
});
test('skill traversal and unknown names are rejected before writes', async t => {
  const cwd = await fixture(t);
  await assert.rejects(install({ command: 'skills', selection: '../../escape', cwd }), /Unknown skill/);
  assert.deepEqual(await readdir(cwd), []);
});
test('single skill is selectable and conflicts do not partially install others', async t => {
  const cwd = await fixture(t);
  await install({ command: 'skills', selection: 'aether-motion', cwd });
  assert.deepEqual(await readdir(path.join(cwd, '.claude/skills')), ['aether-motion']);
  await writeFile(path.join(cwd, '.claude/skills/aether-motion/SKILL.md'), 'custom instructions');
  await assert.rejects(install({ command: 'skills', selection: '--all', cwd }), /Conflict/);
  assert.deepEqual(await readdir(path.join(cwd, '.claude/skills')), ['aether-motion']);
});
test('CLI errors are nonzero and unknown flags cannot trigger installation', async t => {
  const cwd = await fixture(t);
  const cli = new URL('../bin/aether.mjs', import.meta.url);
  const { fileURLToPath } = await import('node:url');
  for (const args of [['init', '--force'], ['skills'], ['skills', '--all', '--cwd'], ['init', '--cwd', cwd, '--cwd', cwd]]) {
    const result = spawnSync(process.execPath, [fileURLToPath(cli), ...args], { cwd, encoding: 'utf8' });
    assert.equal(result.status, 1, result.stderr);
    assert.deepEqual(await readdir(cwd), []);
  }
});
