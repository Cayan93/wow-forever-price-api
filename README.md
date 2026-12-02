# WoW: Forever auction house price API: examples

Free JSON prices for every WoW: Forever auction house in EU and US (Alliance, Horde and Blackwater on every realm
type), read from Blizzard about once an hour. No key, no account, CORS open for GET.

- Documentation: https://umbralmarket.com/forever/developers
- Plain-text reference (for you or your AI assistant): https://umbralmarket.com/forever/developers.txt
- OpenAPI 3.1: https://umbralmarket.com/forever/openapi.json
- MCP server for AI assistants: https://umbralmarket.com/forever/mcp (see below)

## Terms

Free for hobby and commercial projects, on one condition:

1. **Wherever the prices are shown, show a visible link "Data by Umbral Market" to https://umbralmarket.com/forever**

   ```html
   <a href="https://umbralmarket.com/forever">Data by Umbral Market</a>
   ```

   In an addon: in its description and options panel. Every JSON answer carries this rule as `attribution`.
2. Link item names to the item's page, `https://umbralmarket.com/forever/item/{id}` (answers carry it as `url`, lists
   as the pattern `item_url`).
3. Be gentle: one request per house per hour is enough. For many items, ask for a whole house (`/items`, `/history`)
   instead of one request per item. Limit: 200 requests per minute per IP and endpoint.
4. Send a User-Agent that names your tool.
5. Do not sell the data or re-publish it as your own price feed or API.

## Endpoints

| Call | What you get |
|---|---|
| `GET /api/forever/v1/houses?region=eu` | every realm type with the house id of its Alliance, Horde and Blackwater auction house |
| `GET /api/forever/v1/items?region=eu&set=B&faction=alliance` | every price of one auction house (about 30,000 rows) |
| `GET /api/forever/v1/search?q=thorium+poleaxe` | an item's id by its name (exact name first) |
| `GET /api/forever/v1/item/{id}?region=eu` | one item in every auction house of the region |
| `GET /api/forever/v1/history/{id}?region=eu&house=111&period=7d` | hourly or daily history of one item in one house |
| `GET /api/forever/v1/history?region=eu&house=111` | daily history of every item of one house in one call |
| `GET /api/forever/v1/recipes?profession=alchemy` | every profession recipe: product, quantity, reagents, skill levels, Blizzard's recipe id |
| `GET /forever/data/prices.csv?ids=12360,13468&region=eu` | CSV for Google Sheets and Excel |

Base URL `https://umbralmarket.com`. Prices are copper per unit (10000 copper = 1 gold).

### Item ids

The API uses Blizzard's WoW: Forever item ids, the same numbers the game and Wowhead's Forever database use. Items
that are new in Forever have ids above 200,000 (Thorium Poleaxe is `250615`), so an id from a Classic Era list,
another game version or a private-server database often does not exist here and answers 404. A recipe id from
Blizzard's profession API is not an item id either: recipe `54827` makes item `250615`, and `/recipes` carries both
(`recipe` and `product`).

Blizzard's own Forever item endpoint (`/data/wow/item/{id}`) answers 404 for many items that are traded: 42 of 90
listed items in a sample on 2026-12-01, for example Frostreaver Crown (`13127`), and its item search does not find
them either. `/items` and `/search` name every listed item. Look an item id up by name:

```sh
curl "https://umbralmarket.com/api/forever/v1/search?q=thorium+poleaxe"
# {"q":"thorium poleaxe","items":[{"id":250615,"name":"Thorium Poleaxe","q":3,"url":"https://umbralmarket.com/forever/item/250615"}], ...}
```

## Examples

- [`examples/price.mjs`](examples/price.mjs): one item in every house, by id or by name (Node 18+ or a browser)
- [`examples/price.py`](examples/price.py): the same in Python, standard library only
- [`examples/house_history.mjs`](examples/house_history.mjs): biggest price risers of one house over 7 days, one call
- [`examples/crafting_profit.mjs`](examples/crafting_profit.mjs): which recipes of a profession are worth crafting
  right now (`/recipes` joined with `/items`, two calls)

```sh
node examples/price.mjs 12360 eu
node examples/price.mjs "thorium poleaxe" us
python examples/price.py "black lotus" us
node examples/house_history.mjs eu 111
node examples/crafting_profit.mjs alchemy eu B alliance
```

### Google Sheets

Fastest way: [make a copy of the ready-made template](https://docs.google.com/spreadsheets/d/1glN7E_B3KYH-fpbYdeC9C0WDo-kG6d78FLa36agQ01k/copy).
Pick region, realm type and faction on the Start tab; it prices your own item list (quantities and a total) and
has ready lists for herbs, ore and bars, cloth and leather, enchanting, potions and raid consumables.

Or one formula:

```
=IMPORTDATA("https://umbralmarket.com/forever/data/prices.csv?ids=12360,13468&region=eu", ",", "en_US")
```

In a sheet set to a decimal-comma language (German, French …) Sheets separates the arguments with semicolons:
`=IMPORTDATA("…"; ","; "en_US")`. Keep `"en_US"`: without it those sheets read the decimal points wrong.

## For addon authors: bundled fallback prices

An addon cannot ask the web in game. For players without a scan (a fresh alt, a new install) bundle our table at build
time and read it as the last price source:

```
https://umbralmarket.com/forever/data/fallback/eu-pve.lua
```

One file per region (`eu`, `us`) and realm type (`pve`, `pvp`, `rp`, `rppvp`), also as `.json`. It holds the market
value in copper of every profession reagent and crafted item in the Alliance, Horde and Blackwater auction house,
about 55 kB, rebuilt from the hourly scan:

```lua
local t = UmbralMarketFallback and UmbralMarketFallback["eu-pve"]
local copper = t and t.alliance[12360]   -- Arcanite Bar; also t.horde, t.blackwater, t.ts (time of the scan)
```

Show "Data by Umbral Market" (or "estimates by Umbral Market") next to those numbers.

## MCP server (for AI assistants)

Connect Claude, ChatGPT, Cursor or any MCP client and the assistant looks the prices up itself, in a chat or while
it writes code. Remote server over Streamable HTTP, no key, no sign-in, read-only:

```
https://umbralmarket.com/forever/mcp
```

```bash
claude mcp add --transport http umbral-market https://umbralmarket.com/forever/mcp
```

Cursor (`mcp.json`): `{"mcpServers": {"umbral-market": {"url": "https://umbralmarket.com/forever/mcp"}}}`

Tools: `search_items`, `get_item_prices` (every auction house), `get_price_history` (daily), `get_market_overview`
(what sells and what makes gold in one house), `list_auction_houses`, `get_api_guide`. Every answer names its source
and links the item's page. Listed in the official MCP registry as `com.umbralmarket/wow-forever-prices`.

## Discord bot

The same prices as slash commands: `/price <item>`, `/movers`, `/item`. Commands only, no permissions:
https://umbralmarket.com/forever/discord

## Built something?

Tell us on [Discord](https://discord.gg/HXfrnmayyC) or at https://umbralmarket.com/feedback and we list it on the
developer page with a link to it.

## License

The example code is MIT licensed (see `LICENSE`). The price data is free to use under the terms above.

Data by [Umbral Market](https://umbralmarket.com/forever).
