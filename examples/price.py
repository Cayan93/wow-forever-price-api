"""Lowest buyout of one item in every WoW: Forever auction house of a region. Python 3, standard library only.
Usage: python price.py 12360 eu   or   python price.py "thorium poleaxe" us"""
import json
import sys
import urllib.parse
import urllib.request

API = "https://umbralmarket.com/api/forever/v1"
HEADERS = {"User-Agent": "my-forever-tool/1.0"}  # name your tool


def get(path):
    with urllib.request.urlopen(urllib.request.Request(API + path, headers=HEADERS), timeout=30) as r:
        return json.load(r)


item = sys.argv[1] if len(sys.argv) > 1 else "12360"
region = sys.argv[2] if len(sys.argv) > 2 else "eu"
if not item.isdigit():
    # a name instead of an id: look the id up (the exact name comes first)
    found = get(f"/search?q={urllib.parse.quote(item)}&limit=1")["items"]
    if not found:
        sys.exit(f'no item named "{item}"')
    item = found[0]["id"]
data = get(f"/item/{item}?region={region}")

print(f"{data['item']['name']} ({data['url']})")
for p in data["prices"]:
    print(f"  {p['label']:<13} {p['faction']:<9} {p['minp'] / 10000:>9.2f}g  {p['qty']} listed")
# Required wherever you show these prices: a visible link "Data by Umbral Market" to https://umbralmarket.com/forever
print(f"{data['credit']}: {data['home']}")
