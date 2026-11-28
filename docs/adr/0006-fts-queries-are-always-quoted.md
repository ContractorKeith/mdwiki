# FTS queries are always quoted

The FTS5 `unicode61` tokenizer treats punctuation as separators. mdwiki quotes
every compiled clause so user-supplied operators, column names and SQL can never
become executable FTS query syntax. A phrase with no searchable letters or
numbers is a validation error; bare punctuation terms are dropped.
