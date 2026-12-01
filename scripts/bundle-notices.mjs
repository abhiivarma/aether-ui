import { readFile, readdir, writeFile, copyFile } from 'node:fs/promises';
import path from 'node:path';

// Walk the runtime dependency graph, not the development-tool graph.
const visited = new Set();
const sections = [];
async function collect(name) {
  if (visited.has(name)) return;
  visited.add(name);
  const root = path.resolve('node_modules', name);
  const meta = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
  const notices = (await readdir(root)).filter(file => /^(license|copying|copyright|notice)/i.test(file));
  let section = `## ${name}@${meta.version}\nDeclared license: ${meta.license}\n`;
  for (const notice of notices) section += `\n${notice}\n${await readFile(path.join(root, notice), 'utf8')}\n`;
  if (name === 'gsap') {
    // GSAP distributes its notice in source headers and links to its separate terms.
    const core = await readFile(path.join(root, 'gsap-core.js'), 'utf8');
    section += `\n${core.match(/\/\*![\s\S]*?\*\//)?.[0] ?? ''}\nTerms: https://gsap.com/standard-license\n`;
  } else if (!notices.length) throw new Error(`No installed license notice found for ${name}`);
  sections.push(section);
  for (const dependency of Object.keys(meta.dependencies ?? {})) await collect(dependency);
}
for (const name of ['react', 'react-dom', 'motion', 'gsap', 'lenis']) await collect(name);
await writeFile('site-dist/THIRD_PARTY_LICENSES.txt', sections.join('\n\n----------------------------------------\n\n'));
await copyFile('LICENSE', 'site-dist/LICENSE');
await copyFile('THIRD_PARTY_NOTICES.md', 'site-dist/THIRD_PARTY_NOTICES.md');
console.log(`Retained installed license notices for ${visited.size} runtime packages.`);
