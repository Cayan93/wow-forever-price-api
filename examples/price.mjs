// Lowest buyout of one item in every WoW: Forever auction house of a region.
// Node 18+ or any browser. Usage: node price.mjs 12360 eu   or   node price.mjs "thorium poleaxe" us
const API = "https://umbralmarket.com/api/forever/v1";
const headers = { "User-Agent": "my-forever-tool/1.0" }; // name your tool
let [id = "12360", region = "eu"] = process.argv.slice(2);
if (!/^\d+$/.test(id)) {
  // a name instead of an id: look the id up (the exact name comes first)
  const found = await (await fetch(`${API}/search?q=${encodeURIComponent(id)}&limit=1`, { headers })).json();
  if (!found.items?.length) throw new Error(`no item named "${id}"`);
  id = found.items[0].id;
}
const res = await fetch(`${API}/item/${id}?region=${region}`, { headers });
if (!res.ok) throw new Error(`HTTP ${res.status}`);
const data = await res.json();
const gold = (copper) => (copper / 10000).toFixed(2) + "g";
console.log(`${data.item.name} (${data.url})`);
for (const p of data.prices) {
  console.log(`  ${p.label.padEnd(13)} ${p.faction.padEnd(9)} ${gold(p.minp).padStart(10)}  ${p.qty} listed`);
}
// Required wherever you show these prices: a visible link "Data by Umbral Market" to https://umbralmarket.com/forever
console.log(`${data.credit}: ${data.home}`);
