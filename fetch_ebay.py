"""Writes data/items.json from the seller's own active eBay listings (Trading API)."""
import json, os, sys, urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from xml.sax.saxutils import escape

NS = {"e": "urn:ebay:apis:eBLBaseComponents"}


def request_page(token, page):
    body = f"""<?xml version="1.0" encoding="utf-8"?>
<GetMyeBaySellingRequest xmlns="urn:ebay:apis:eBLBaseComponents">
  <RequesterCredentials><eBayAuthToken>{escape(token)}</eBayAuthToken></RequesterCredentials>
  <ActiveList><Include>true</Include><Pagination><EntriesPerPage>200</EntriesPerPage><PageNumber>{page}</PageNumber></Pagination></ActiveList>
</GetMyeBaySellingRequest>"""
    req = urllib.request.Request("https://api.ebay.com/ws/api.dll", data=body.encode(), headers={
        "X-EBAY-API-CALL-NAME": "GetMyeBaySelling",
        "X-EBAY-API-SITEID": "0",
        "X-EBAY-API-COMPATIBILITY-LEVEL": "1193",
        "Content-Type": "text/xml",
    })
    with urllib.request.urlopen(req, timeout=60) as resp:
        return ET.fromstring(resp.read())


def parse(root):
    if root.findtext("e:Ack", "", NS) not in ("Success", "Warning"):
        raise RuntimeError(root.findtext(".//e:LongMessage", "eBay request failed", NS))
    items = []
    for it in root.findall("e:ActiveList/e:ItemArray/e:Item", NS):
        price = it.find("e:SellingStatus/e:CurrentPrice", NS)
        if price is None:
            price = it.find("e:BuyItNowPrice", NS)
        if price is None:
            continue
        items.append({
            "title": it.findtext("e:Title", "", NS),
            "price": float(price.text),
            "currency": price.get("currencyID", "USD"),
            "url": it.findtext("e:ListingDetails/e:ViewItemURL", "", NS),
            "image": it.findtext("e:PictureDetails/e:GalleryURL", "", NS),
            "auction": it.findtext("e:ListingType", "", NS) == "Chinese",
        })
    pages = int(root.findtext("e:ActiveList/e:PaginationResult/e:TotalNumberOfPages", "0", NS))
    return items, pages


def main():
    token = os.environ.get("EBAY_AUTH_TOKEN", "").strip()
    if not token:
        print("EBAY_AUTH_TOKEN not set; publishing without listings.")
        return
    items, page, pages = [], 1, 1
    while page <= pages:
        found, pages = parse(request_page(token, page))
        items += found
        page += 1
    with open("data/items.json", "w", encoding="utf-8") as f:
        json.dump({"updated": datetime.now(timezone.utc).isoformat(timespec="seconds"), "items": items}, f)
    print(f"Saved {len(items)} listings.")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        sys.exit(f"eBay sync failed: {exc}")
