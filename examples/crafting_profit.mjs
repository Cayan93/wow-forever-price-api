// Which recipes of a profession are worth crafting right now? Joins /recipes (products and reagents) with /items
// (every price of one auction house): two requests in total.
// Usage: node crafting_profit.mjs alchemy eu B alliance      (set: A PvP, B PvE, D Roleplay, E Roleplay PvP)
const [profession = "alchemy", region = "eu", set = "B", faction = "alliance"] = process.argv.slice(2);
const API = "https://umbralmarket.com/api/forever/v1";
const get = async (path) => {
  const res = await fetch(API + path, { headers: { "User-Agent": "my-forever-tool/1.0" } }); // name your tool
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${path}`);
  return res.json();
};
const [recipes, house] = await Promise.all([
  get(`/recipes?profession=${profession}`),
  get(`/items?region=${region}&set=${set}&faction=${faction}`),
]);
const col = Object.fromEntries(house.fields.map((name, i) => [name, i]));
const price = new Map(); // item id -> lowest buyout in copper (plain items only, no "of the Bear" variants)
for (const row of house.rows) if (row[col.bkey] === "") price.set(row[col.id], row[col.minp]);

const out = [];
let skipped = 0;
for (const r of recipes.recipes) {
  const sell = price.get(r.product);
  const costs = r.reagents.map(([id, n]) => (price.has(id) ? price.get(id) * n : null));
  if (!sell || costs.includes(null)) { skipped++; continue; } // not listed, or a reagent only a vendor sells
  const cost = costs.reduce((a, b) => a + b, 0);
  out.push({ name: r.name, id: r.product, cost, profit: sell * r.qty * 0.95 - cost }); // 5% auction house cut
}
out.sort((a, b) => b.profit - a.profit);
const gold = (copper) => (copper / 10000).toFixed(2) + "g";
console.log(`${recipes.professions[profession]}, ${house.label} ${faction} (${region.toUpperCase()}): top crafts by profit`);
for (const c of out.slice(0, 15)) {
  console.log(`  ${gold(c.profit).padStart(10)} profit  ${gold(c.cost).padStart(10)} mats  ${c.name}  ${house.item_url.replace("{id}", c.id)}`);
}
console.log(`(${skipped} recipes skipped: product not listed or a reagent is not on the auction house)`);
// Required wherever you show these prices: a visible link "Data by Umbral Market" to https://umbralmarket.com/forever
console.log(`${house.credit}: ${house.home}`);
