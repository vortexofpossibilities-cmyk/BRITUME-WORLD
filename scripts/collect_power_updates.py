import json
import re
import html
import urllib.request
import urllib.parse
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "public" / "power-updates.json"

FEEDS = [
    "https://www.bpc.bw/feed/",
    "https://www.bpc.bw/press-releases-announcements/feed/",
    "https://news.google.com/rss/search?q=" +
    urllib.parse.quote(
        '("power outage" OR "electricity outage" OR "load shedding" '
        'OR "planned power interruption" OR "power restoration") when:14d'
    ) + "&hl=en&gl=US&ceid=US:en",
    "https://news.google.com/rss/search?q=" +
    urllib.parse.quote(
        'Botswana BPC electricity outage OR power interruption when:14d'
    ) + "&hl=en&gl=BW&ceid=BW:en",
]

COUNTRIES = [
    "Botswana", "South Africa", "Namibia", "Zimbabwe", "Zambia",
    "Mozambique", "Lesotho", "Eswatini", "United States", "Canada",
    "United Kingdom", "Australia", "India", "Nigeria", "Kenya",
    "Ghana", "Tanzania", "Uganda", "Germany", "France", "Japan",
    "New Zealand", "Brazil", "Mexico"
]

def clean(value):
    value = html.unescape(re.sub(r"<[^>]+>", " ", value or ""))
    return re.sub(r"\s+", " ", value).strip()

def category(text):
    text = text.lower()
    if "load shedding" in text or "loadshed" in text:
        return "Load shedding"
    if "restoration" in text or "restored" in text or "back on" in text:
        return "Electricity restoration"
    if "planned" in text or "maintenance" in text:
        return "Planned interruption"
    if "outage" in text or "power cut" in text or "blackout" in text:
        return "Power outage"
    return "Electricity news"

def find_country(text):
    lower = text.lower()
    for country in COUNTRIES:
        if country.lower() in lower:
            return country
    return "Global"

def parse_date(value):
    if not value:
        return ""
    try:
        return parsedate_to_datetime(value).astimezone(
            timezone.utc
        ).isoformat()
    except Exception:
        return ""

def get_text(item, name):
    node = item.find(name)
    return node.text.strip() if node is not None and node.text else ""

def collect():
    results = {}
    for url in FEEDS:
        try:
            request = urllib.request.Request(
                url,
                headers={"User-Agent": "BRITUME-WORLD-PowerUpdates/1.0"}
            )
            with urllib.request.urlopen(request, timeout=20) as response:
                root = ET.fromstring(response.read())

            for item in root.findall(".//item"):
                title = clean(get_text(item, "title"))
                link = get_text(item, "link")
                summary = clean(get_text(item, "description"))
                published = parse_date(
                    get_text(item, "pubDate")
                )
                source_node = item.find("source")
                source = (
                    clean(source_node.text)
                    if source_node is not None and source_node.text
                    else urllib.parse.urlparse(url).netloc
                )

                if not title or not link:
                    continue

                combined = title + " " + summary
                results[link] = {
                    "title": title,
                    "link": link,
                    "summary": summary[:500],
                    "published": published,
                    "source": source,
                    "category": category(combined),
                    "country": find_country(combined),
                }

        except Exception as error:
            print("Feed unavailable:", url, str(error))

    items = sorted(
        results.values(),
        key=lambda item: item["published"],
        reverse=True
    )[:150]

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(
        json.dumps({
            "generatedAt": datetime.now(timezone.utc).isoformat(),
            "items": items
        }, indent=2, ensure_ascii=False),
        encoding="utf-8"
    )
    print("Collected", len(items), "published updates.")

if __name__ == "__main__":
    collect()
import json
import re
import html
import urllib.request
import urllib.parse
import xml.etree.ElementTree as ET

from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "public" / "power-updates.json"

COUNTRIES = [
    ("Botswana", "BW"),
    ("South Africa", "ZA"),
    ("Namibia", "NA"),
    ("Zimbabwe", "ZW"),
    ("Zambia", "ZM"),
    ("Mozambique", "MZ"),
    ("Lesotho", "LS"),
    ("Eswatini", "SZ"),
    ("United States", "US"),
    ("Canada", "CA"),
    ("United Kingdom", "GB"),
    ("Australia", "AU"),
    ("India", "IN"),
    ("Nigeria", "NG"),
    ("Kenya", "KE"),
    ("Ghana", "GH"),
    ("Tanzania", "TZ"),
    ("Uganda", "UG"),
    ("Germany", "DE"),
    ("France", "FR"),
    ("Japan", "JP"),
    ("New Zealand", "NZ"),
    ("Brazil", "BR"),
    ("Mexico", "MX"),
]

SEARCH_TERMS = (
    '("power outage" OR "electricity outage" '
    'OR "load shedding" OR "planned power interruption" '
    'OR "power restoration" OR "electricity maintenance") '
    'when:14d'
)


def clean(value):
    value = html.unescape(
        re.sub(r"<[^>]+>", " ", value or "")
    )
    return re.sub(r"\s+", " ", value).strip()


def classify(text):
    text = text.lower()

    if "load shedding" in text or "loadshed" in text:
        return "Load shedding"

    if any(word in text for word in [
        "restoration",
        "restored",
        "power back"
    ]):
        return "Electricity restoration"

    if "planned" in text or "maintenance" in text:
        return "Planned interruption"

    if any(word in text for word in [
        "outage",
        "power cut",
        "blackout"
    ]):
        return "Power outage"

    return "Electricity news"


def parse_date(value):
    if not value:
        return ""

    try:
        return parsedate_to_datetime(
            value
        ).astimezone(timezone.utc).isoformat()
    except Exception:
        return ""


def get_text(item, name):
    node = item.find(name)

    if node is not None and node.text:
        return node.text.strip()

    return ""


def collect():

    feeds = [
        (
            "https://www.bpc.bw/feed/",
            "Botswana"
        ),
        (
            "https://www.bpc.bw/press-releases-announcements/feed/",
            "Botswana"
        )
    ]

    for country, code in COUNTRIES:

        query = urllib.parse.quote(SEARCH_TERMS)

        url = (
            "https://news.google.com/rss/search?q="
            + query
            + "&hl=en&gl="
            + code
            + "&ceid="
            + code
            + ":en"
        )

        feeds.append((url, country))

    results = {}

    for url, country in feeds:

        try:

            request = urllib.request.Request(
                url,
                headers={
                    "User-Agent": "BRITUME-WORLD-PowerUpdates/1.0"
                }
            )

            with urllib.request.urlopen(
                request,
                timeout=20
            ) as response:

                root = ET.fromstring(response.read())

            for item in root.findall(".//item"):

                title = clean(get_text(item, "title"))
                link = get_text(item, "link")
                summary = clean(
                    get_text(item, "description")
                )

                if not title or not link:
                    continue

                source_node = item.find("source")

                if (
                    source_node is not None
                    and source_node.text
                ):
                    source = clean(source_node.text)
                else:
                    source = urllib.parse.urlparse(
                        url
                    ).netloc

                combined = title + " " + summary

                results[link] = {
                    "title": title,
                    "link": link,
                    "summary": summary[:500],
                    "published": parse_date(
                        get_text(item, "pubDate")
                    ),
                    "source": source,
                    "category": classify(combined),
                    "country": country
                }

        except Exception as error:

            print(
                "Feed unavailable:",
                url,
                str(error)
            )

    items = sorted(
        results.values(),
        key=lambda item: item["published"],
        reverse=True
    )[:300]

    OUTPUT.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    OUTPUT.write_text(
        json.dumps(
            {
                "generatedAt": datetime.now(
                    timezone.utc
                ).isoformat(),
                "items": items
            },
            indent=2,
            ensure_ascii=False
        ),
        encoding="utf-8"
    )

    print(
        "Collected",
        len(items),
        "published electricity updates."
    )


if __name__ == "__main__":
    collect()
