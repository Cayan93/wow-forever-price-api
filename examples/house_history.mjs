// Daily history of every item of one auction house in a single call (instead of one request per item).
// Usage: node house_history.mjs eu 111
const [region = "eu", house = "111"] = process.argv.slice(2);
const res = await fetch(`https://umbralmarket.com/api/forever/v1/history?region=${region}&house=${house}`, {
  headers: { "User-Agent": "my-forever-tool/1.0", "Accept-Encoding": "gzip" },
});
if (!res.ok) throw new Error(`HTTP ${res.status}`);
const h = await res.json();
const mkt = h.fields.indexOf("mkt");
const qty = h.fields.indexOf("qty");
const last = h.days.length - 1;
// items whose market value rose most over the last 7 days (only items with at least 20 units listed)
const rows = Object.entries(h.items)
  .filter(([, days]) => days[last - 7]?.[qty] >= 20 && days[last]?.[qty] >= 20)
  .map(([id, days]) => [id, days[last - 7][mkt], days[last][mkt]])
  .map(([id, a, b]) => [id, (b / a - 1) * 100])
  .sort((x, y) => y[1] - x[1])
  .slice(0, 10);
for (const [id, pct] of rows) console.log(`${h.item_url.replace("{id}", id)}  +${pct.toFixed(0)}%`);
console.log(`${h.credit}: ${h.home}`);
