# FarsiSpec MCP

[Home](../README.md) · [فارسی](MCP.fa.md)

The local stdio server uses the official MCP TypeScript SDK v1 and exposes seven read-only tools. Install the repository dependencies, then run `node bin/farsispec.js mcp` through your MCP client; stdout is reserved for protocol messages.

| Tool | Purpose |
| --- | --- |
| audit_catalog | Supply source/target file names and contents, plus optional policy; receive bilingual diagnostics and scope |
| audit_catalog_page | Full audit totals and one bounded page of active diagnostics |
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

For large reports call audit_catalog_page with the same source, target and policy and optional offset (default 0), pageSize (default 50, maximum 100). Follow page.nextOffset until null. Each request reruns the audit; use identical files and a fixed asOf policy date when relevant. The envelope contains full audit summary and only that page's active diagnostics, not the complete report or suppressed details. It is intentionally not accepted as a report for regression comparison. The 1 MB result ceiling still applies; lower pageSize for large individual diagnostics.

## Independent client interoperability

CI now tests newline-delimited JSON-RPC using a Python standard-library client independent of the JavaScript SDK. A pinned Codex CLI configuration smoke test adds, lists, reads and removes the server in a temporary CODEX_HOME, without authentication or a model request. This verifies CLI registration, not a signed-in Codex agent calling a tool. For a live agent test, register the server in your normal trusted environment and ask Codex to list its rules and audit a small non-sensitive sample. Review the selected tool call and result. Official configuration guidance: https://developers.openai.com/codex/mcp/.
