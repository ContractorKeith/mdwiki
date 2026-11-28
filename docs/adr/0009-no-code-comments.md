# No code comments

Source, tests and scripts carry no comments. Comments drift from the code,
restate it, or excuse a shortcut that then spreads. A decision that cannot be
read from the code belongs in an ADR here; a known shortcut belongs in a GitHub
issue. The ban is enforced by the local ESLint rule `mdwiki/no-comments` and by
`scripts/comments.mjs --check` for shell scripts.

The ban is a ratchet. `comment-baseline.json` records how many comments a file
may still hold. A file over its count fails lint; a file under its count also
fails until the baseline is lowered with `npm run comments -- --update-baseline`,
which refuses to raise any count. Shebang lines are not comments.
