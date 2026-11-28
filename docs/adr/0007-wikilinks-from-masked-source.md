# Wikilinks are read from masked source text

Wikilinks are found in the original note text, not the Markdown AST. The
Markdown parser is used only to locate excluded syntax such as code; those ranges
are masked with spaces, so offsets and the original spelling of every link are
retained and separate text runs are never joined.
