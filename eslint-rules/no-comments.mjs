import { readFileSync } from 'node:fs';
import { dirname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const defaultBaseline = () => JSON.parse(readFileSync(`${root}/comment-baseline.json`, 'utf8'));

export default {
  meta: {
    type: 'suggestion',
    docs: { description: 'Ban code comments, ratcheted by comment-baseline.json (docs/adr/0009).' },
    schema: [{ type: 'object', properties: { baseline: { type: 'object' } }, additionalProperties: false }],
    messages: {
      banned: 'Comments are banned (docs/adr/0009-no-code-comments.md): {{file}} has {{count}}, baseline allows {{allowed}}. Move decisions to an ADR, shortcuts to an issue.',
      lower: '{{file}} has {{count}} comments but its baseline allows {{allowed}}. Run `npm run comments -- --update-baseline`.',
    },
  },
  create(context) {
    const file = relative(root, context.filename).split(sep).join('/');
    const baseline = context.options[0]?.baseline ?? defaultBaseline();
    const allowed = baseline[file] ?? 0;
    return {
      Program(node) {
        const comments = context.sourceCode.getAllComments().filter((comment) => comment.type !== 'Shebang');
        const data = { file, count: comments.length, allowed };
        if (comments.length > allowed) for (const comment of comments) context.report({ loc: comment.loc, messageId: 'banned', data });
        else if (comments.length < allowed) context.report({ node, messageId: 'lower', data });
      },
    };
  },
};
