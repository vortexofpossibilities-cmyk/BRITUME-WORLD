
import html
import json
import re
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path


# --------------------------------------------------
# BRITUME WORLD - POWER UPDATE COLLECTOR
# --------------------------------------------------

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "public" / "power-updates.json"

USER_AGENT = "BRITUME-WORLD-PowerUpdates/2.0"
REQUEST_TIMEOUT = 25
MAX_ITEMS = 300
DAYS_BACK = 14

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


# Country names and recognizable locations.
# These are used as evidence, not the Google News search region.

COUNTRY_PATTERNS = {
    "Botswana": [
        r"\bbotswana\b",
        r"\bbpc\b",
        r"\bbotswana power corporation\b",
        r"\bmorupule\b",
        r"\bgaborone\b",
        r"\bmaun\b",
        r"\bpalapye\b",
        r"\bfrancistown\b",
        r"\bserowe\b",
        r"\bselebi[- ]?phikwe\b",
        r"\bjwaneng\b",
        r"\borapa\b",
        r"\bmmadinare\b",
        r"\bphokoje\b",
        r"\bkanye\b",
        r"\btati\b",
    ],
    "South Africa": [
        r"\bsouth africa\b",
        r"\beskom\b",
        r"\b johannesburg\b",
        r"\bpretoria\b",
        r"\bcape town\b",
        r"\bdurban\b",
        r"\bwestern cape\b",
        r"\bgauteng\b",
        r"\bkwazulu[- ]?natal\b",
    ],
    "Namibia": [
        r"\bnamibia\b",
        r"\bnampower\b",
        r"\bwindhoek\b",
        r"\bwalvis bay\b",
        r"\bswakopmund\b",
    ],
    "Zimbabwe": [
        r"\bzimbabwe\b",
        r"\bzesa\b",
        r"\bharare\b",
        r"\bbulawayo\b",
        r"\bmutare\b",
    ],
    "Zambia": [
        r"\bzambia\b",
        r"\bzesco\b",
        r"\blusaka\b",
        r"\bkitwe\b",
        r"\blivingstone\b",
    ],
    "Mozambique": [
        r"\bmozambique\b",
        r"\bedm\b",
        r"\beletricidade de mocambique\b",
        r"\bmaputo\b",
        r"\bbeira\b",
        r"\bnampula\b",
    ],
    "Lesotho": [
        r"\blesotho\b",
        r"\blhda\b",
        r"\bmaseru\b",
    ],
    "Eswatini": [
        r"\beswatini\b",
        r"\beskom eswatini\b",
        r"\bswaziland\b",
        r"\bmbabane\b",
        r"\bmanzini\b",
    ],
    "United States": [
        r"\bunited states\b",
        r"\busa\b",
        r"\bu\.s\.a?\b",
        r"\bcalifornia\b",
        r"\btexas\b",
        r"\bnew york\b",
        r"\bflorida\b",
        r"\bwashington state\b",
    ],
    "Canada": [
        r"\bcanada\b",
        r"\bontario\b",
        r"\bquebec\b",
        r"\balberta\b",
        r"\btoronto\b",
        r"\bvancouver\b",
    ],
    "United Kingdom": [
        r"\bunited kingdom\b",
        r"\bbritain\b",
        r"\bengland\b",
        r"\bscotland\b",
        r"\bwales\b",
        r"\bnorthern ireland\b",
        r"\blondon\b",
    ],
    "Australia": [
        r"\baustralia\b",
        r"\bnew south wales\b",
        r"\bqueensland\b",
        r"\bvictoria australia\b",
        r"\bsydney\b",
        r"\bmelbourne\b",
        r"\bbrisbane\b",
    ],
    "India": [
        r"\bindia\b",
        r"\bnew delhi\b",
        r"\bmumbai\b",
        r"\bchennai\b",
        r"\bbengaluru\b",
        r"\bkolkata\b",
    ],
    "Nigeria": [
        r"\bnigeria\b",
        r"\babuja\b",
        r"\blagos\b",
        r"\beko electricity\b",
        r"\bdisco\b",
    ],
    "Kenya": [
        r"\bkenya\b",
        r"\bkenya power\b",
        r"\bnairobi\b",
        r"\bmombasa\b",
    ],
    "Ghana": [
        r"\bghana\b",
        r"\becg\b",
        r"\baccra\b",
        r"\bk umasi\b",
        r"\bkumasi\b",
    ],
    "Tanzania": [
        r"\btanzania\b",
        r"\btanesco\b",
        r"\bdar es salaam\b",
        r"\bdodoma\b",
    ],
    "Uganda": [
        r"\buganda\b",
        r"\bumeme\b",
        r"\bkampala\b",
    ],
    "Germany": [
        r"\bgermany\b",
        r"\bberlin\b",
        r"\bmunich\b",
        r"\bhamburg\b",
    ],
    "France": [
        r"\bfrance\b",
        r"\bparis\b",
        r"\blyon\b",
        r"\bmarseille\b",
    ],
    "Japan": [
        r"\bjapan\b",
        r"\btokyo\b",
        r"\bosaka\b",
        r"\bkyoto\b",
    ],
    "New Zealand": [
        r"\bnew zealand\b",
        r"\bnz\b",
        r"\bauckland\b",
        r"\bwellington\b",
    ],
    "Brazil": [
        r"\bbrazil\b",
        r"\bbrasil\b",
        r"\bsao paulo\b",
        r"\brio de janeiro\b",
    ],
    "Mexico": [
        r"\bmexico\b",
        r"\bmexico city\b",
        r"\bguadalajara\b",
        r"\bmonterrey\b",
    ],
}


POWER_TERMS = [
    "electricity",
    "power outage",
    "power cut",
    "load shedding",
    "blackout",
    "power interruption",
    "electricity supply",
    "power restoration",
    "electricity maintenance",
    "power station",
    "electricity grid",
    "energy supply",
]


# --------------------------------------------------
# CLEANING AND CLASSIFICATION
# --------------------------------------------------

def clean(value):
    value = html.unescape(
        re.sub(r"<[^>]+>", " ", value or "")
    )

    return re.sub(r"\s+", " ", value).strip()


def classify(text):
    text = text.lower()

    if "load shedding" in text or "loadshed" in text:
        return "Load shedding"

    if any(term in text for term in [
        "restoration",
        "restored",
        "power restored",
        "power back",
        "electricity restored",
    ]):
        return "Electricity restoration"

    if any(term in text for term in [
        "planned outage",
        "planned interruption",
        "scheduled interruption",
        "maintenance",
    ]):
        return "Planned interruption"

    if any(term in text for term in [
        "unexpected outage",
        "unplanned outage",
        "power outage",
        "electricity outage",
        "power cut",
        "blackout",
    ]):
        return "Power outage"

    if "warning" in text or "alert" in text:
        return "Electricity warning"

    return "Electricity news"


def is_power_related(text):
    lower = text.lower()

    return any(
        term in lower
        for term in POWER_TERMS
    )


# --------------------------------------------------
# COUNTRY IDENTIFICATION
# --------------------------------------------------

def detect_country(text, source, link):
    """
    Detect the country from article content and
    recognizable locations.

    Never use the Google News search region as
    proof of the article's actual country.
    """

    searchable = (
        clean(text) + " " +
        clean(source) + " " +
        clean(link)
    ).lower()

    matches = []

    for country, patterns in COUNTRY_PATTERNS.items():
        for pattern in patterns:
            if re.search(pattern, searchable):
                matches.append(country)
                break

    # A direct BPC source is strong evidence.
    host = urllib.parse.urlparse(link).netloc.lower()

    if (
        host.endswith("bpc.bw")
        or "botswana power corporation" in searchable
    ):
        return {
            "country": "Botswana",
            "countryConfidence": "high",
            "countryEvidence": "Official Botswana Power Corporation source",
        }

    # A single country match is usable.
    if len(matches) == 1:
        return {
            "country": matches[0],
            "countryConfidence": "medium",
            "countryEvidence": "Country or location identified in article information",
        }

    # Multiple country mentions can mean a regional story.
    if len(matches) > 1:
        return {
            "country": "Regional / multiple countries",
            "countryConfidence": "low",
            "countryEvidence": "More than one country mentioned",
        }

    # Never guess from the search locale.
    return {
        "country": "International / country unconfirmed",
        "countryConfidence": "unconfirmed",
        "countryEvidence": "No reliable country identified",
    }


# --------------------------------------------------
# DATE HANDLING
# --------------------------------------------------

def parse_date(value):
    if not value:
        return ""

    value = value.strip()

    try:
        parsed = parsedate_to_datetime(value)

        if parsed.tzinfo is None:
            parsed = parsed.replace(
                tzinfo=timezone.utc
            )

        return parsed.astimezone(
            timezone.utc
        ).isoformat()

    except Exception:
        pass

    try:
        parsed = datetime.fromisoformat(
            value.replace("Z", "+00:00")
        )

        if parsed.tzinfo is None:
            parsed = parsed.replace(
                tzinfo=timezone.utc
            )

        return parsed.astimezone(
            timezone.utc
        ).isoformat()

    except Exception:
        return ""


def get_text(item, name):
    node = item.find(name)

    if node is not None:
        if node.text:
            return node.text.strip()

    return ""


# --------------------------------------------------
# RSS FEED CREATION
# --------------------------------------------------

def build_feeds():
    feeds = []

    # Official Botswana Power Corporation feeds.
    feeds.append((
        "https://www.bpc.bw/feed/",
        "Botswana official source"
    ))

    feeds.append((
        "https://www.bpc.bw/press-releases-announcements/feed/",
        "Botswana official source"
    ))

    # Botswana-focused discovery.
    botswana_query = (
        '("power outage" OR "electricity outage" '
        'OR "load shedding" OR "power interruption" '
        'OR "power restoration" OR "electricity maintenance") '
        'Botswana when:14d'
    )

    feeds.append((
        make_google_news_url(
            botswana_query,
            "BW"
        ),
        "Botswana discovery"
    ))

    # Worldwide discovery.
    global_query = (
        '("power outage" OR "electricity outage" '
        'OR "load shedding" OR "planned power interruption" '
        'OR "power restoration" OR "electricity maintenance") '
        'when:14d'
    )

    feeds.append((
        make_google_news_url(
            global_query,
            "US"
        ),
        "Worldwide discovery"
    ))

    # Country-focused discovery.
    for country, code in COUNTRIES:

        query = (
            '("power outage" OR "electricity outage" '
            'OR "load shedding" OR "power interruption" '
            'OR "power restoration") '
            + country +
            " when:14d"
        )

        feeds.append((
            make_google_news_url(query, code),
            country + " discovery"
        ))

    return feeds


def make_google_news_url(query, country_code):
    encoded = urllib.parse.quote(query)

    return (
        "https://news.google.com/rss/search?q="
        + encoded
        + "&hl=en&gl="
        + country_code
        + "&ceid="
        + country_code
        + ":en"
    )


# --------------------------------------------------
# DOWNLOAD AND READ FEEDS
# --------------------------------------------------

def download_feed(url):
    request = urllib.request.Request(
        url,
        headers={
            "User-Agent": USER_AGENT,
            "Accept": "application/rss+xml, application/xml, text/xml",
        }
    )

    with urllib.request.urlopen(
        request,
        timeout=REQUEST_TIMEOUT
    ) as response:

        return ET.fromstring(
            response.read()
        )


def extract_article(item, feed_description):
    title = clean(
        get_text(item, "title")
    )

    link = get_text(
        item,
        "link"
    ).strip()

    summary = clean(
        get_text(item, "description")
    )

    published = parse_date(
        get_text(item, "pubDate")
    )

    source_node = item.find("source")

    if (
        source_node is not None
        and source_node.text
    ):
        source = clean(source_node.text)
    else:
        source = feed_description

    if not title or not link:
        return None

    combined = title + " " + summary

    if not is_power_related(combined):
        return None

    country_info = detect_country(
        combined,
        source,
        link
    )

    return {
        "title": title,
        "link": link,
        "summary": summary[:700],
        "published": published,
        "source": source,
        "category": classify(combined),
        "country": country_info["country"],
        "countryConfidence": country_info["countryConfidence"],
        "countryEvidence": country_info["countryEvidence"],
    }


# --------------------------------------------------
# COLLECT AND REMOVE DUPLICATES
# --------------------------------------------------

def collect():
    results = {}

    feeds = build_feeds()

    print("Starting BRITUME WORLD power update collection.")
    print("Checking", len(feeds), "feeds.")

    successful_feeds = 0
    failed_feeds = 0

    for url, description in feeds:

        try:
            root = download_feed(url)

            successful_feeds += 1

            for item in root.findall(".//item"):

                article = extract_article(
                    item,
                    description
                )

                if not article:
                    continue

                link = article["link"]

                # Keep the same article only once.
                if link not in results:
                    results[link] = article

                else:
                    existing = results[link]

                    # Prefer stronger country evidence.
                    confidence_order = {
                        "unconfirmed": 0,
                        "low": 1,
                        "medium": 2,
                        "high": 3,
                    }

                    if confidence_order.get(
                        article["countryConfidence"], 0
                    ) > confidence_order.get(
                        existing["countryConfidence"], 0
                    ):
                        results[link] = article

        except Exception as error:
            failed_feeds += 1

            print(
                "Feed unavailable:",
                description,
                str(error)
            )

    # Sort by publication date.
    items = sorted(
        results.values(),
        key=lambda item: item["published"] or "",
        reverse=True
    )

    items = items[:MAX_ITEMS]

    # Count country results.
    country_counts = {}

    for item in items:
        country = item["country"]

        country_counts[country] = (
            country_counts.get(country, 0) + 1
        )

    # Save the feed.
    OUTPUT.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    payload = {
        "generatedAt": datetime.now(
            timezone.utc
        ).isoformat(),
        "total": len(items),
        "successfulFeeds": successful_feeds,
        "failedFeeds": failed_feeds,
        "countryCounts": country_counts,
        "items": items,
    }

    OUTPUT.write_text(
        json.dumps(
            payload,
            indent=2,
            ensure_ascii=False
        ),
        encoding="utf-8"
    )

    print("--------------------------------")
    print("BRITUME WORLD collection complete.")
    print("Articles collected:", len(items))
    print("Successful feeds:", successful_feeds)
    print("Failed feeds:", failed_feeds)
    print("Country breakdown:")

    for country, count in sorted(
        country_counts.items()
    ):
        print(country + ":", count)

    print("Saved to:", OUTPUT)
    print("--------------------------------")


if __name__ == "__main__":
    collect()
