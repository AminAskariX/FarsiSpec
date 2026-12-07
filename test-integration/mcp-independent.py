"""Independent stdio protocol test; no shared JavaScript MCP SDK or credentials."""
import json
import queue
import subprocess
import threading
from pathlib import Path

proc = subprocess.Popen(
    ["node", str(Path("bin/farsispec.js").resolve()), "mcp"],
    stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
    text=True, encoding="utf-8", bufsize=1,
)
lines = queue.Queue()
def read():
    for line in proc.stdout:
        lines.put(line)
    lines.put(None)
threading.Thread(target=read, daemon=True).start()

def send(message):
    proc.stdin.write(json.dumps({"jsonrpc": "2.0", **message}) + "\n")
    proc.stdin.flush()

def request(id, method, params):
    send({"id": id, "method": method, "params": params})
    while True:
        line = lines.get(timeout=25)
        assert line is not None, "MCP server exited"
        msg = json.loads(line)
        if msg.get("id") == id:
            assert "error" not in msg, msg
            return msg["result"]

try:
    result = request(1, "initialize", {"protocolVersion": "2025-03-26",
        "capabilities": {}, "clientInfo": {"name": "independent-python", "version": "1.0"}})
    assert result["serverInfo"]["name"] == "farsispec"
    send({"method": "notifications/initialized"})
    tools = request(2, "tools/list", {})["tools"]
    assert len(tools) == 7
    assert all(t["annotations"]["readOnlyHint"] for t in tools)
    source = {"name": "en.json", "text": '{"a":"Hi {n}","b":"Bye {n}"}'}
    target = {"name": "fa.json", "text": '{"a":"سلام","b":"خداحافظ"}'}
    for offset in (0, 1):
        call = request(3 + offset, "tools/call", {"name": "audit_catalog_page",
            "arguments": {"source": source, "target": target, "pageSize": 1, "offset": offset}})
        assert not call.get("isError"), call
        page = json.loads(call["content"][0]["text"])
        assert page["summary"]["errors"] == 2 and len(page["diagnostics"]) == 1
        assert page["page"]["nextOffset"] == (1 if offset == 0 else None)
        assert page["diagnostics"][0]["guidance"]["fixFa"]
    print("PASS: independent Python JSON-RPC initialize, discovery and paginated MCP calls")
finally:
    proc.stdin.close()
    try:
        proc.wait(timeout=5)
    except subprocess.TimeoutExpired:
        proc.kill()
        proc.wait(timeout=5)
