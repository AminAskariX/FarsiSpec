# FarsiSpec MCP

[Home](../README.md) · [فارسی](MCP.fa.md)

The local stdio server uses the official MCP TypeScript SDK v1 and exposes six read-only tools. Install the repository dependencies, then run `node bin/farsispec.js mcp` through your MCP client; stdout is reserved for protocol messages.

| Tool | Purpose |
| --- | --- |
| audit_catalog | Supply source/target file names and contents, plus optional policy; receive bilingual diagnostics and scope |
| explain_rule | Explain a stable rule ID |
| list_rules | Discover supported rules |
| compare_reports | Compare compatible reports |
| pseudo_catalog | Create synthetic RTL strings |
| calendar_check | Run reference date fixtures (not the application) |

Example stdio configuration for a compatible client:

```json
{
  "mcpServers": {
    "farsispec": {
      "command": "node",
      "args": ["/absolute/path/FarsiSpec/bin/farsispec.js", "mcp"]
    }
  }
}
```

Codex CLI example (adjust the absolute path):

```bash
codex mcp add farsispec -- node /absolute/path/FarsiSpec/bin/farsispec.js mcp
```

The client must read authorized files itself and pass their contents as tool arguments. No arbitrary paths, shell commands, network fetching, application adapters or browser launches are exposed. A worker limits execution to 15 seconds, with a 1 MB result ceiling and bounded input. The transport is stdio only, not a hosted HTTP connector. Data sent to a client may be processed by that client's provider; do not send secrets. ChatGPT web integration requires an appropriate supported connection and is not included in this local transport. SDK client discovery and calls are covered by integration tests; specific third-party clients have not been independently tested.
