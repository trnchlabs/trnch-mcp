# Trnch: Robinhood Chain rug checker and MCP server

[![Trnch on HEY Research Lab](https://heyresearch.xyz/api/badge/trnch)](https://heyresearch.xyz/project/trnch?utm_source=badge&utm_medium=readme)

[![TRNCH MCP connector – tool definition quality and endpoint health on Glama](https://glama.ai/mcp/connectors/fun.trnch/trnch/badges/score.svg)](https://glama.ai/mcp/connectors/fun.trnch/trnch)

**Robinhood Chain MCP server for AI agents: rug checker, wallet scan, alerts, Earn and best-route swaps.** Check and trade Robinhood Chain tokens (chainId 4663) from your agent through [TRNCH](https://trnch.fun): a non-custodial trading terminal with a live feed of screened launches.

![trnch_check on a rugged Robinhood Chain token](assets/trnch-check.png)

## Quick start

Add `https://trnch.fun/api/mcp` as a remote MCP server in Claude, Cursor or any MCP client, then ask: "Check this Robinhood Chain token: 0x...". No key, no wallet. Or from a terminal, the live numbers:

```
curl https://trnch.fun/api/bot/v1/stats
```

## What it does

- **Rug checker**: `trnch_check` tells any agent, without a key, whether a Robinhood Chain token is kept out by Trnch and its public risk category. A signal, never a guarantee. Every decision is public at <https://trnch.fun/tia>.
- **Wallet scan**: `trnch_scan_wallet` checks everything a wallet holds, no key.
- **The Heat**: new tokens, ranked live a few seconds after their pool is created.
- **Alerts**: a signed webhook when a token a wallet holds is newly flagged.
- **Earn**: lend and borrow USDG on Morpho markets on Robinhood Chain. Rates are variable and liquidation applies.
- **Best route**: each swap is quoted across nine routers (KyberSwap, LI.FI, Uniswap, 0x, SushiSwap, 1inch, Velora, Nordstern, FlowRouter). The best return is built as a transaction your wallet signs. TRNCH never holds funds or keys.

Live numbers, no key: <https://trnch.fun/api/bot/v1/stats>.

## Connect

Remote MCP server, streamable HTTP:

```
https://trnch.fun/api/mcp
```

Claude Desktop, Cursor or any MCP client that supports remote servers:

```json
{
  "mcpServers": {
    "trnch": {
      "url": "https://trnch.fun/api/mcp",
      "headers": { "Authorization": "Bearer trnch_bot_YOUR_KEY" }
    }
  }
}
```

The free tools and the two `trnch_register` tools work without a key. Without a key, `trnch_buy` and `trnch_sell` return a `signUrl`: the Trnch trade page with the token, side and amount already filled in, for the user to connect a wallet and sign. Robinhood Chain only.

Stdio-only client: run the bridge (Node 18+, no dependencies), or `docker build -t trnch-mcp .`

```json
{
  "mcpServers": {
    "trnch": {
      "command": "npx",
      "args": ["-y", "github:trnchlabs/trnch-mcp"],
      "env": { "TRNCH_API_KEY": "trnch_bot_YOUR_KEY" }
    }
  }
}
```

## Elysium

The same server runs on Elysium (chainId 99901, gas HYPE):

```
https://trnch.fun/elysium/api/mcp
```

Without a key: `trnch_check` (facts read on chain: sell test at two sizes, launch hook fee, liquidity, creator launches, launchpad, forced transfer check; facts, never a verdict), `trnch_scan_wallet`, `trnch_top_volume`, `trnch_stats` and `trnch_quote` (best of five routers: Uniswap, KyberSwap, LI.FI, Nordstern, 0x). With a key: `trnch_buy`, `trnch_sell` and `trnch_confirm`. Trnch runs no rug screen on this chain.

Stdio bridge: set `"TRNCH_CHAIN": "elysium"` in `env`.

## Agent frameworks

Ready-made integrations in [`integrations/`](integrations): an [ElizaOS plugin](integrations/eliza), a [GOAT SDK plugin](integrations/goat) and a [Coinbase AgentKit action provider](integrations/agentkit). Each one reads the Heat, buys and sells from the agent's own wallet, and creates the API key by wallet signature. Shipping an agent to others? Set your TRNCH referral code (`ref` / `TRNCH_REF`): every swap made with a key it creates pays you 25% of the TRNCH fee, for life.

## Tools

| Tool | Key | What it does |
|---|---|---|
| `trnch_check` | no | Rug and honeypot check of any Robinhood Chain token: status, public risk category, copycat link. A token that passes the buy screen also has `signUrl` |
| `trnch_scan_wallet` | no | Checks every ERC-20 a wallet holds in one call, flagged tokens first, with `canSell` and a sell hint. Up to 3 holdings that pass the buy screen have `signUrl` and `cta` |
| `trnch_swap_link` | no | Prepares a buy or a sell (token, side, amount) and returns the link for your user to sign |
| `trnch_top_24h` | no | Best tokens that entered the Heat in the last 24 hours |
| `trnch_stats` | no | Live public numbers for the last 24 hours |
| `trnch_quote` | no | Quote a pair across nine routers, net of the Trnch fee |
| `earn_markets` | no | Morpho markets lending USDG on Robinhood Chain, and the USDG vaults when open |
| `earn_position` | no | Earn positions of a wallet, read on chain |
| `earn_quote` | no | Summary of a borrow, a deposit or a Multiply before building it |
| `trnch_register_message` | no | Message your wallet signs to get a key |
| `trnch_register` | no | Sends the signature, returns the key (shown once) |
| `trnch_heat` | yes | The live Heat: screened tokens as opaque ids with market numbers, plus newly spotted ones |
| `trnch_buy` | yes | Build a buy (`tokenId` or `token`, `amountUsd` paid in USDG): returns the transaction to sign |
| `trnch_sell` | yes | Build a sell for USDG, by `percent` or `amount` |
| `trnch_confirm` | yes | Optional: report the tx hash so the volume counts for your Trnch account |
| `trnch_alerts_subscribe` | yes | Signed webhook when a token a wallet holds is newly flagged |
| `trnch_alerts_list` | yes | List your alert subscriptions |
| `trnch_alerts_unsubscribe` | yes | Remove an alert subscription |
| `earn_build` | yes | Build an Earn action (deposit, withdraw, borrow, repay, collateral, Multiply, vaults) for your wallet to sign |
| `trnch_partner_fee_get` | partner | Read a partner's default integrator fee |
| `trnch_partner_fee_set` | partner | Set it, 0 to 100 basis points |

Every trade and Earn call returns transactions for your wallet to sign. Nothing is sent by Trnch.

## The `cta` line and `swapUrl`

Results that can lead to a swap carry a `cta` field: one line, in English, with one link to the Trnch trade page. Show it to your user as it is. A result for a single token also carries `swapUrl`, the same link on its own: the trade page with that token already filled in. The link signs nothing; the user sees the quote, then signs in their own wallet. A token Trnch refuses to buy gets no buy link.

When there is a natural place to start, the cta link opens the matching tab of the Trade page with `?tab=`. If the tab is not available on the chain the server runs for, the link is the plain trade page, never a tab the page would ignore. Tab values:

| `tab=` | Opens |
|---|---|
| `stocks` | The official Stock Tokens, newest first, then by 24 h volume (`trnch_scan_wallet` on a wallet holding one) |
| `top-volume` | The listed tokens with the most 24 h volume, stablecoins left out (the fallback link on Elysium) |

## From a check to a swap: `signUrl`

`trnch_check` returns `signUrl` when the token passes the buy screen of `trnch_buy`. It is the Trnch trade page for that token, where your user picks the amount, connects a wallet and signs. A flagged token has no buy link. `signUrl` can also be missing when the screen could not finish: the check still stands, it only means no link was prepared. Robinhood Chain only.

To fill in the amount too, or to prepare a sell, call `trnch_swap_link` with `token`, `side` and `amountUsd` or `percent`. No key is needed and nothing is bought or sold until the user signs.

`node examples/check-then-buy.mjs 0xToken 25` checks a token, then prints the link for a 25 dollar buy.

## Example: print the `cta` line

`node examples/cta.mjs 0xYourWallet` calls `trnch_scan_wallet` on the remote server and prints the `cta` line.

## Fees

Swaps through the MCP server and the Bot API: 0.25% standard, 0.10% between major assets, 0.05% between a Stock Token and a major asset, 0.50% for tokens under 24 h old or with no known launch time. The rate is returned as `feeBps` and is already deducted from quotes.

A Trnch partner can add an integrator fee (`integratorFeeBps`, 0 to 100 basis points, or its default fee with the `X-Trnch-Partner-Key` header). It is added to the Trnch fee and paid to the partner through the partner program once the swap is confirmed on chain.

## Get a key (no browser)

1. Call `GET https://trnch.fun/api/bot/v1/register?wallet=0xYourWallet`. It returns `message`.
2. Sign `message` with that wallet using `personal_sign`. No funds move.
3. Call `POST /register` with `{ wallet, message, signature }`. It returns your `trnch_bot_...` key.

Up to 3 keys per wallet.

See [`examples/agent.ts`](examples/agent.ts) for a full example: key, Heat, buy, sign.

## Limits

- 60 calls per minute per key, 30 of which can be quotes, buys or sells.
- A token TRNCH refuses returns `409 token not tradable through TRNCH`.

## Links

- Agents: <https://trnch.fun/agents>
- Elysium agents: <https://trnch.fun/elysium/agents>
- Docs: <https://docs.trnch.fun>
- Contracts: <https://github.com/trnchlabs/trnch-contracts>
- Bot API docs: <https://trnch.fun/bot>
- OpenAPI: <https://trnch.fun/openapi.json>
- Agent guide: <https://trnch.fun/skill.md>
- Official MCP registry: `fun.trnch/trnch`
- Terms: <https://docs.trnch.fun/legal/terms>. TRNCH data is licensed for trading through TRNCH only.
