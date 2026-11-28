---
name: delete-comment
description: Remove code comments from mdwiki under the no-comments ratchet (docs/adr/0009). Classify each comment, delete it, move decisions into ADRs, file issues for shortcuts, and lower comment-baseline.json. Use for /delete-comment, "clean up comments", a lint failure from mdwiki/no-comments, or when comment-baseline.json still lists files.
---

# Delete comments

Comments are banned in mdwiki (docs/adr/0009-no-code-comments.md). This skill
clears what the ratchet still allows, or the comments a change just added.

## 1. Inventory

Run `npm run comments`. It lists every comment in tracked `.ts`, `.mjs`, `.js`
and `.sh` files as `path:line<TAB>text`, then a total. Use it rather than grep:
it parses each file, so comments after template literals or regexes are found.
With an argument (`/delete-comment src/core`), work only on those paths.

## 2. Classify each comment

Read the surrounding code before deciding. Each comment gets one category:

| Category | Test | Action |
|---|---|---|
| Tautology | Says what the code, a name, a test title or an existing doc already says | Delete |
| Stale | Describes code that moved, changed or no longer exists | Delete |
| Excuse | Justifies a shortcut: a swallowed error, an unenforced precondition, a hard-coded special case, a retry-once, a hand-rolled copy of something a dependency does | Delete and file an issue |
| Decision Record | Explains a non-obvious choice or constraint that the code cannot show and that a future change could break | Delete and move into an ADR |

Rules of thumb: if deleting it would let a careful reader break an invariant,
it is a Decision Record. If it says "caller must", "already", "only", or "never"
about something the types do not enforce, suspect an Excuse. Check
`docs/adr/`, `docs/features/v0.1/SPEC.md` and `docs/*.md` first; a decision
already written down makes the comment a Tautology.

## 3. Act

- Delete the comment. A whole-line comment takes its line with it; a trailing
  comment leaves the code. An empty `catch {}` left behind fails `no-empty`;
  write `catch { return; }` when that is equivalent, or fix the shortcut.
- Decision Record: add a paragraph to the ADR that already covers the area, or
  write the next numbered `docs/adr/NNNN-<slug>.md` in the existing style: a
  `#` title and one or two short paragraphs, decision and reason, no template.
  Verify each claim against the code before writing it.
- Excuse: `gh issue create -R ContractorKeith/mdwiki --label enhancement` with
  the file and line, the removed comment quoted, what is hacky, a suggested fix
  and a done-when. Group comments that excuse the same shortcut into one issue.
- Never change behavior in the same pass. Fixing an Excuse is its own PR.

## 4. Ratchet and verify

Run `npm run comments -- --update-baseline`; it lowers counts and refuses to
raise one. Then run `bash scripts/accept.sh`. Lint fails if a file is above its
baseline (new comments) or below it (baseline not lowered).

## 5. Report

One table: file:line, category, action (ADR file or issue number). Then lines
removed (`git diff --stat`), comments left (`npm run comments | tail -1`), and
the PR link. Commit as `chore: delete comments in <scope>`.
