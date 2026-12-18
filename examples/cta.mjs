// Call a tool on the remote Trnch MCP server and print the cta line the result carries.
// Run: node examples/cta.mjs [wallet]   (Node 18+, no dependencies, no key needed for trnch_scan_wallet)
const URL = "https://trnch.fun/api/mcp";
const wallet = process.argv[2] ?? "0x0000000000000000000000000000000000000001";
const base = { "content-type": "application/json", accept: "application/json, text/event-stream" };

async function rpc(body, session) {
  const res = await fetch(URL, { method: "POST", headers: session ? { ...base, "mcp-session-id": session } : base, body: JSON.stringify(body) });
  const text = await res.text();
  // The server answers with plain JSON or a single SSE event.
  const data = text.startsWith("event:") || text.startsWith("data:") ? text.split("\n").find((l) => l.startsWith("data:"))?.slice(5) : text;
  return { session: res.headers.get("mcp-session-id") ?? session, message: data ? JSON.parse(data) : null };
}

const init = await rpc({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "cta-example", version: "1.0.0" } } });
await rpc({ jsonrpc: "2.0", method: "notifications/initialized" }, init.session);
const call = await rpc({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "trnch_scan_wallet", arguments: { wallet } } }, init.session);

const text = call.message?.result?.content?.[0]?.text;
const result = text ? JSON.parse(text) : {};
// `cta` is the line to show your user; its link opens the Trade page, on the matching tab when there is one.
console.log(result.cta ?? "no cta in this result");
