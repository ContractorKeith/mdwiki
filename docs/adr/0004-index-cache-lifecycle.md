# Index cache lifecycle and coordination

The index cache uses fixed file names inside its directory, so mdwiki never
erases a caller-supplied directory. Cooperating processes serialize through a
coordinator SQLite database whose stable inode releases its transaction when a
process dies; the coordinator and its sidecars are never unlinked while any
cooperating process may use it. When two processes bind a new cache at once, the
loser of the `EEXIST` race rebinds to the winner's cache.

Inputs are validated before any cache file is created or changed, and only real
indexed operations bind storage; previews never touch the cache. A rebuild
completes vault discovery before starting its batch, so a traversal failure can
never publish an empty or partial rebuild as a success.

Lock ordering is fixed: a mutation's transaction ends before any index work
starts. Mutations coordinate through `.mdwiki/mutations.sqlite` in the vault
itself, independent of `--index-dir`, so every writer to one vault serializes
regardless of where its index lives.

Only code holding the lock can open or publish the data cache: `coordinate()`
hands its action a `Coordinated` token that `openCache` and `publishCache`
require, so the precondition is checked by the type system.
