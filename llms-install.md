# Installing the Trnch MCP server

Trnch is a remote MCP server for Robinhood Chain (chainId 4663): rug and honeypot check, wallet scan, live new-token feed, alerts, Earn and best-route swaps. Nothing to build or install for the remote server.

## 1. Add the server

Add this to the MCP settings of your client (Cline: `cline_mcp_settings.json`; Claude Desktop: `claude_desktop_config.json`; Cursor: `.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "trnch": {
      "url": "https://trnch.fun/api/mcp"
    }
  }
}
```

If the client only supports stdio servers, use the bridge in this repository (Node 18+, no dependencies):

```json
{
  "mcpServers": {
    "trnch": {
      "command": "npx",
      "args": ["-y", "github:trnchlabs/trnch-mcp"],
      "env": { "TRNCH_API_KEY": "" }
    }
  }
}
```

Leave `TRNCH_API_KEY` empty for the free tools: `trnch_check`, `trnch_scan_wallet`, `trnch_top_24h`, `trnch_stats`, `trnch_quote`, `earn_markets`, `earn_position`, `earn_quote`.

## 2. Check it works (no key)

Call `trnch_check` with any Robinhood Chain token address. It returns `status` (kept_out, in_heat, seen, unknown) and a public risk category. Then call `trnch_stats` for the live numbers.

## 3. Trade (optional, needs a key)

1. Call `trnch_register_message` with the agent wallet address.
2. Sign the returned message with that wallet (personal_sign, EIP-191) and call `trnch_register` with the signature. The API key is returned once.
3. Add it to the server config as a header: `"headers": { "Authorization": "Bearer trnch_bot_..." }`.
4. Use `trnch_heat`, `trnch_buy`, `trnch_sell`, `trnch_alerts_subscribe` and `earn_build`. Each trade returns a transaction that the agent's own wallet signs; Trnch never holds funds.

More: <https://trnch.fun/agents>, <https://docs.trnch.fun>, <https://github.com/trnchlabs/trnch-contracts>.

Never share the wallet private key with anyone, Trnch included.
