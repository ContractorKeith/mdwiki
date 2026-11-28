# Pinned paths and vault identity

A pathname can be replaced between checks, so mdwiki pins physical identity.
The selected vault root's device and inode are recorded once per process and
rechecked before every operation. Ordinary ancestor symlinks are resolved only at
that vault boundary; metadata and cache paths may contain no user-owned symlink
components, including existing ancestors. Root-owned symlinks are treated as
system aliases (macOS `/var` and `/tmp`, Linux `/bin`) and canonicalized in
place; only root can create them, so this rule names no platform paths. Running
mdwiki as root therefore trusts every symlink on the cache path.

Writes pin every observed directory on the way to the target and the target
itself, and require the physical spelling of each name even on case- or
normalization-insensitive filesystems. All validation happens before any parent
directory is created; previews validate missing parents without `mkdir`, and a
replacement never creates parents.

Listings recheck the whole parent chain because directory entries describe an
earlier observation. Exclusive creation publishes with `link()`, which is atomic
and refuses any existing path, including a dangling symlink. Cleanup of an owned
temporary file rechecks the parent chain first, so a swapped parent can never
lead to removing an unrelated file. Once a write is published it is never rolled
back: a later cleanup or coordination failure returns the result with a
`publication_warning` instead.
