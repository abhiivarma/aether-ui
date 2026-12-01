import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { skillNames } from '../bin/aether.mjs';

const root = new URL('../skills/', import.meta.url);
const dirs = await readdir(root);
if (dirs.length !== 8 || !skillNames.every(name => dirs.includes(name))) throw new Error('Expected eight registered skills');
for (const name of skillNames) {
  const text = (await readFile(new URL(`${name}/SKILL.md`, root), 'utf8')).replace(/\r\n/g, '\n');
  const frontmatter = text.match(/^---\r?\n([\s\S]+?)\r?\n---\r?\n/);
  if (!frontmatter || !frontmatter[1].includes(`name: ${name}\n`) || !/^description: .+/m.test(frontmatter[1])) throw new Error(`Invalid frontmatter: ${name}`);
  if (name.length > 64 || !/^[a-z0-9-]+$/.test(name)) throw new Error(`Invalid name: ${name}`);
  for (const match of text.matchAll(/\]\((references\/[^)]+)\)/g)) {
    const target = new URL(`${name}/${match[1]}`, root);
    if (!(await stat(target)).isFile()) throw new Error(`Missing reference: ${target}`);
    const reference = await readFile(target, 'utf8');
    for (const nested of reference.matchAll(/\]\((?!https?:|#)([^)]+)\)/g)) await stat(new URL(nested[1], target));
  }
  console.log(`Validated: ${name}`);
}
