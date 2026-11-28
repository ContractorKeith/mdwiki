# MCP validates arguments in shared operations

MCP tools advertise their precise input schema, but argument validation happens
in the shared application operation, not the SDK. A well-formed tool call with
bad arguments therefore gets mdwiki's stable application error envelope, the
same one the CLI returns, rather than an SDK protocol error.
