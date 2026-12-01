"""Lowest buyout of one item in every WoW: Forever auction house of a region. Python 3, standard library only.
Usage: python price.py 12360 eu"""
import json
import sys
import urllib.request

item_id = sys.argv[1] if len(sys.argv) > 1 else "12360"
region = sys.argv[2] if len(sys.argv) > 2 else "eu"
req = urllib.request.Request(f"https://umbralmarket.com/api/forever/v1/item/{item_id}?region={region}",
                             headers={"User-Agent": "my-forever-tool/1.0"})  # name your tool
with urllib.request.urlopen(req, timeout=30) as r:
    data = json.load(r)

print(f"{data['item']['name']} ({data['url']})")
for p in data["prices"]:
    print(f"  {p['label']:<13} {p['faction']:<9} {p['minp'] / 10000:>9.2f}g  {p['qty']} listed")
# Required wherever you show these prices: a visible link "Data by Umbral Market" to https://umbralmarket.com/forever
print(f"{data['credit']}: {data['home']}")
