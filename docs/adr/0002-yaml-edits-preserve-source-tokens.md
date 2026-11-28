# YAML frontmatter edits preserve source tokens

Metadata adoption edits the parsed YAML document nodes instead of round-tripping
through JSON, because JSON rounds big integers and the YAML serializer normalizes
scalars such as `+001`, `1e3` and quoted escapes. Original single-line scalar
tokens are kept verbatim; collections and block strings keep ordinary YAML
semantics. The document keeps source tokens and comments, and public JSON
represents integers outside the safe range by their source text.

Body input follows the existing note's newline convention and is never reflowed.
A merge that would change an omitted field through a modified YAML anchor is
refused rather than reinterpreted, since merging anchors can invalidate aliases.
