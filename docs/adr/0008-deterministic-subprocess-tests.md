# Deterministic subprocess tests

Every test subprocess is time-bounded, reaped, and started outside any user
vault. Tests never use sleeps: MCP sessions close stdin only after every
expected reply, and filesystem races are reproduced with controlled `readdir`
boundaries rather than timing. The package test packs a source copy that
deliberately has no `dist`, reusing the installed `node_modules` through a
symlink so the compiler is available without a fresh install.
Installed-package checks run with a `PATH` holding only `node` and `npm`, never
the user's or global npm binary directories, so only the package under test can
answer.
