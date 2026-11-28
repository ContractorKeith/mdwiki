import { test } from 'node:test';
import { RuleTester } from 'eslint';
import rule from '../eslint-rules/no-comments.mjs';

test('no-comments bans comments beyond the baseline and forces the baseline down', () => {
  const filename = new URL('../src/example.mjs', import.meta.url).pathname;
  const banned = [{ messageId: 'banned' }];
  new RuleTester().run('no-comments', rule, {
    valid: [
      { filename, code: '#!/usr/bin/env node\nconst a = 1;', options: [{ baseline: {} }] },
      { filename, code: '// kept for now\nconst a = 1;', options: [{ baseline: { 'src/example.mjs': 1 } }] },
    ],
    invalid: [
      { filename, code: 'const a = 1; // restates', options: [{ baseline: {} }], errors: banned },
      { filename, code: '/* a */ const a = 1; // b', options: [{ baseline: { 'src/example.mjs': 1 } }], errors: [...banned, ...banned] },
      { filename, code: 'const a = 1;', options: [{ baseline: { 'src/example.mjs': 2 } }], errors: [{ messageId: 'lower' }] },
    ],
  });
});
