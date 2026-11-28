# Wikilinks are read from masked source text

Wikilinks are found in the original note text, not the Markdown AST. The
Markdown parser is used only to locate excluded syntax such as code; those ranges
are masked with spaces, so offsets and the original spelling of every link are
retained and separate text runs are never joined.

The body is parsed in chunks of about 32 KiB, split only at a blank line
followed by an unindented line, so each chunk starts at top level. A chunk that
ends inside an open fence or HTML block grows until the construct closes; past
256 KiB still open, the rest of the note is treated as excluded. Chunks with no
`[[` and no fence or `<` are not parsed. Memory stays bounded for 10 MiB notes;
whole-note parsing needed over 2 GiB of heap.
