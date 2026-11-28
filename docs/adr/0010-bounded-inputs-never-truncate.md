# Bounded inputs never truncate silently

Every size limit fails loudly instead of truncating. CLI file and stdin input is
read incrementally and rejected when oversize or not valid UTF-8. A note that
grows while it is read is a conflict, never a truncated success. Search snippets
bound characters around the first match, since one token can be very long. The
MCP stdio buffer allows six bytes per input byte plus headroom, because JSON may
escape every byte as six characters; a request over 10 MiB on the wire with a
body under the note limit must still succeed.

Note reads retry a conflict (the file replaced between open and final check) up
to three attempts in `readRawNote`, so every reader gets the same bound; a note
still conflicting after that is reported, never returned stale or truncated.
