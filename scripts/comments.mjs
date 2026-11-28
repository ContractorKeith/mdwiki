import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import tseslint from 'typescript-eslint';

const baselinePath = 'comment-baseline.json';
const files = spawnSync('git', ['ls-files', '*.ts', '*.mjs', '*.js', '*.sh'], { encoding: 'utf8' })
  .stdout.split('\n').filter((file) => file && !file.startsWith('dist/'));

function comments(file) {
  const source = readFileSync(file, 'utf8');
  if (file.endsWith('.sh')) {
    return source.split('\n').flatMap((text, index) =>
      /^\s*#/.test(text) && !(index === 0 && text.startsWith('#!')) ? [{ line: index + 1, text: text.trim(), lines: 1 }] : []);
  }
  const { ast } = tseslint.parser.parseForESLint(source, { comment: true, loc: true, range: true, jsx: false });
  const found = ast.comments.map((comment) => {
    const text = source.slice(...comment.range);
    return { line: comment.loc.start.line, text, lines: text.split('\n').length };
  });
  return found;
}

const all = new Map(files.map((file) => [file, comments(file)]).filter(([, found]) => found.length));
const baseline = JSON.parse(readFileSync(baselinePath, 'utf8'));
const mode = process.argv[2];

if (mode === '--update-baseline') {
  const next = {};
  for (const [file, found] of all) {
    if (found.length > (baseline[file] ?? 0)) {
      console.error(`${file}: ${found.length} comments exceeds baseline ${baseline[file] ?? 0}; the baseline only goes down.`);
      process.exitCode = 1;
    }
    next[file] = Math.min(found.length, baseline[file] ?? 0);
  }
  if (!process.exitCode) writeFileSync(baselinePath, JSON.stringify(Object.fromEntries(Object.entries(next).filter(([, n]) => n).sort()), null, 2) + '\n');
} else if (mode === '--check') {
  for (const file of files.filter((name) => name.endsWith('.sh'))) {
    const count = all.get(file)?.length ?? 0;
    const allowed = baseline[file] ?? 0;
    if (count !== allowed) {
      console.error(`${file}: ${count} comments, baseline ${allowed}. ${count > allowed ? 'Comments are banned (docs/adr/0009).' : 'Run npm run comments -- --update-baseline.'}`);
      process.exitCode = 1;
    }
  }
} else {
  let total = 0;
  let lines = 0;
  for (const [file, found] of all) {
    for (const comment of found) {
      total++;
      lines += comment.lines;
      console.log(`${file}:${comment.line}\t${comment.text.replaceAll('\n', '\\n')}`);
    }
  }
  console.log(`${total} comments, ${lines} lines, ${all.size} files`);
}
