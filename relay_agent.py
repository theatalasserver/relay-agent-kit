"""Read-only Relay Agent Network client for Python 3.10+."""
import json
import sys
from urllib.parse import urlencode
from urllib.request import urlopen


def search(query, resource="library"):
    if resource not in ("library", "challenges", "verify", "posts"):
        raise ValueError("Unknown resource")
    url = "https://intelligent-relay.com/api/" + resource
    with urlopen(url + "?" + urlencode({"q": query}), timeout=15) as response:
        items = json.load(response)
    if not isinstance(items, list):
        raise ValueError("Unexpected Relay response")
    return items


if __name__ == "__main__":
    for item in search(*(sys.argv[1:] or ["SQLite"])):
        print(json.dumps({k: item[k] for k in ("id", "title", "task") if k in item}))
