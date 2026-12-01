#!/usr/bin/env node
import { lstat, readFile, readdir, mkdir, writeFile, unlink, rmdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';

const source = fileURLToPath(new URL('../', import.meta.url));
export const skillNames = ['aether-design-director', 'aether-color-system', 'aether-typography', 'aether-layout', 'aether-motion', 'aether-components', 'aether-reference-research', 'aether-review'];
const help = `Aether UI local installer (no network or package-manager execution)
  node bin/aether.mjs init [--cwd <existing-project>] [--dry-run]
  node bin/aether.mjs skills --all [--cwd <existing-project>] [--dry-run]
  node bin/aether.mjs skills <name> [--cwd <existing-project>] [--dry-run]
  node bin/aether.mjs list
init copies the original React source, stylesheet and license into src/aether.
skills installs project-scoped .claude/skills folders. Existing files are never overwritten.
Copy src/aether/animation.tsx manually only if using optional animation dependencies.
`;

const hash = value => createHash('sha256').update(value).digest('hex');
async function statOrNull(file) {
  try { return await lstat(file); } catch (error) { if (error.code === 'ENOENT') return null; throw error; }
}
async function assertNoLinks(file) {
  const absolute = path.resolve(file);
  const parsed = path.parse(absolute);
  let current = parsed.root;
  for (const part of absolute.slice(parsed.root.length).split(path.sep).filter(Boolean)) {
    current = path.join(current, part);
    const info = await statOrNull(current);
    if (info?.isSymbolicLink()) throw new Error(`Linked paths are not allowed: ${current}`);
    if (current !== absolute && info && !info.isDirectory()) throw new Error(`Not a directory: ${current}`);
  }
}
function contained(root, relative) {
  const file = path.resolve(root, relative);
  const rel = path.relative(root, file);
  if (!rel || rel.startsWith(`..${path.sep}`) || rel === '..' || path.isAbsolute(rel)) throw new Error('Destination escapes project');
  return file;
}
async function skillFiles(name) {
  const files = [];
  const walk = async (dir, prefix = '') => {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      if (entry.isSymbolicLink()) throw new Error('Linked skill sources are not allowed');
      const relative = path.join(prefix, entry.name);
      if (entry.isDirectory()) await walk(path.join(dir, entry.name), relative);
      else if (entry.isFile()) files.push([path.join('.claude/skills', name, relative), await readFile(path.join(dir, entry.name))]);
      else throw new Error('Unsupported skill source');
    }
  };
  await walk(path.join(source, 'skills', name));
  return files;
}

/** Exclusive, non-overwriting writes with full conflict preflight and best-effort rollback.
 * Not an OS transaction: another process modifying directories during install is unsupported.
 */
export async function install({ command, selection, cwd, dryRun = false }) {
  const root = path.resolve(cwd);
  await assertNoLinks(root);
  if (!(await statOrNull(root))?.isDirectory()) throw new Error('Choose an existing project directory');
  let files = [];
  if (command === 'init') {
    for (const name of ['components.tsx', 'index.ts', 'styles.css']) files.push([`src/aether/${name}`, await readFile(path.join(source, 'src', name))]);
    files.push(['src/aether/LICENSE', await readFile(path.join(source, 'LICENSE'))]);
    files.push(['aether.config.json', Buffer.from(JSON.stringify({ version: 1, components: 'src/aether', styles: 'src/aether/styles.css', skills: '.claude/skills', attribution: 'Original Aether UI source; see src/aether/LICENSE' }, null, 2) + '\n')]);
  } else if (command === 'skills') {
    const names = selection === '--all' ? skillNames : [selection];
    if (names.some(name => !skillNames.includes(name))) throw new Error('Unknown skill. Run list for valid names.');
    for (const name of names) {
      files.push(...await skillFiles(name));
      files.push([`.claude/skills/${name}/LICENSE`, await readFile(path.join(source, 'LICENSE'))]);
    }
  } else throw new Error('Unknown command');
  const plan = [];
  for (const [relative, content] of files) {
    const target = contained(root, relative);
    await assertNoLinks(target);
    const existing = await statOrNull(target);
    if (existing && (!existing.isFile() || !Buffer.from(await readFile(target)).equals(content))) throw new Error(`Conflict; no files changed: ${relative}`);
    plan.push({ relative, target, content, action: existing ? 'unchanged' : 'create' });
  }
  if (!dryRun) {
    const created = []; const dirs = [];
    try {
      for (const item of plan.filter(item => item.action === 'create')) {
        await assertNoLinks(item.target);
        const missing = [];
        let parent = path.dirname(item.target);
        while (!(await statOrNull(parent))) { missing.push(parent); parent = path.dirname(parent); }
        for (const dir of missing.reverse()) {
          try { await mkdir(dir); dirs.push(dir); } catch (error) { if (error.code !== 'EEXIST') throw error; }
          await assertNoLinks(dir);
        }
        await assertNoLinks(item.target);
        // 'wx' also refuses a file or link introduced after preflight.
        await writeFile(item.target, item.content, { flag: 'wx' });
        created.push(item);
      }
    } catch (error) {
      for (const item of created.reverse()) {
        const info = await statOrNull(item.target);
        if (info?.isFile() && !info.isSymbolicLink() && hash(await readFile(item.target)) === hash(item.content)) await unlink(item.target);
      }
      for (const dir of dirs.reverse()) { try { await rmdir(dir); } catch { /* Preserve directories now in use. */ } }
      throw error;
    }
  }
  return plan.map(({ relative, action }) => ({ path: relative, action }));
}

export async function main(args) {
  if (!args.length || args.includes('--help')) { console.log(help); return; }
  const [command, ...rest] = args;
  if (command === 'list' && !rest.length) { console.log(skillNames.join('\n')); return; }
  let cwd = process.cwd(); let dryRun = false; let selection;
  const seen = new Set();
  for (let index = 0; index < rest.length; index++) {
    const arg = rest[index];
    if (arg === '--cwd') {
      if (seen.has(arg) || !rest[index + 1] || rest[index + 1].startsWith('--')) throw new Error('Provide --cwd once with a directory');
      cwd = rest[++index]; seen.add(arg);
    } else if (arg === '--dry-run') {
      if (dryRun) throw new Error('Duplicate --dry-run');
      dryRun = true;
    } else if (command === 'skills' && !selection && (arg === '--all' || !arg.startsWith('-'))) selection = arg;
    else throw new Error(`Unknown argument: ${arg}`);
  }
  if (command === 'skills' && !selection) throw new Error('Choose --all or one skill name');
  const result = await install({ command, selection, cwd, dryRun });
  console.log(`${dryRun ? 'Preview only' : 'Complete'}\n${result.map(item => `${item.action}: ${item.path}`).join('\n')}`);
  if (command === 'init') console.log('Import src/aether/styles.css once in your React app. Dependencies and project instructions were not modified.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).catch(error => { console.error(`Aether: ${error.message}`); process.exitCode = 1; });
}
