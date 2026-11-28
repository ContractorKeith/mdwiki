# Watcher notifications are hints

Filesystem notifications only mark the index dirty; scans and reads apply the
authoritative path policy. Each process-selected vault has one watch lifecycle,
and its index queue never holds a mutation lock while awaiting index work.

The watcher attaches before the first scan and rescans if notified during a
scan. A published mdwiki write bumps the revision directly, because its index
work can be queued before the OS notification arrives. Node's recursive watcher
would otherwise install watches on symlink targets, so symlinked path components
are ignored before descent and parents are rechecked on later notifications;
paths that vanish or cannot be read still trigger reconciliation.

Startup failures that the lifecycle has already reported as events are settled
by `start()`; a failure that bypassed the event stream stops the watcher and
surfaces as an error with exit 5. Caller errors (`RequestError`: bad queries,
cursors or backlinks targets) never count toward the three-failure stop.
