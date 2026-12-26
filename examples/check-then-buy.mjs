// Check a token, then print the link where the user signs the buy.
// Run: node examples/check-then-buy.mjs <token> [amountUsd]   (Node 18+, no dependencies, no key)
const URL = "https://trnch.fun/api/mcp";
const [token, amount = "10"] = process.argv.slice(2);
if (!/^0x[0-9a-fA-F]{40}$/.test(token ?? "") || !(Number(amount) > 0)) {
  console.error("usage: node examples/check-then-buy.mjs <token address> [amountUsd]");
  process.exit(1);
}
const base = { "content-type": "application/json", accept: "application/json, text/event-stream" };

async function rpc(body, session) {
  const res = await fetch(URL, { method: "POST", headers: session ? { ...base, "mcp-session-id": session } : base, body: JSON.stringify(body) });
  const text = await res.text();
  // The server answers with plain JSON or a single SSE event.
  const data = text.startsWith("event:") || text.startsWith("data:") ? text.split("\n").find((l) => l.startsWith("data:"))?.slice(5) : text;
  return { session: res.headers.get("mcp-session-id") ?? session, message: data ? JSON.parse(data) : null };
}

const init = await rpc({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "check-then-buy", version: "1.0.0" } } });
await rpc({ jsonrpc: "2.0", method: "notifications/initialized" }, init.session);

let id = 2;
async function tool(name, args) {
  const { message } = await rpc({ jsonrpc: "2.0", id: id++, method: "tools/call", params: { name, arguments: args } }, init.session);
  const text = message?.result?.content?.[0]?.text;
  if (!text || message.result.isError) throw new Error(`${name}: ${text ?? JSON.stringify(message?.error ?? "no answer")}`);
  return JSON.parse(text);
}

const check = await tool("trnch_check", { token });
console.log(check.summary);
// A flagged token stops here. trnch_swap_link runs its own check too and gives no buy link for a token Trnch keeps out.
if (check.status === "kept_out") {
  console.log("Flagged by trnch: no buy link.");
} else {
  const link = await tool("trnch_swap_link", { token, side: "buy", amountUsd: Number(amount) });
  console.log(link.swapUrl ? link.cta : "No buy link for this token.");
}
