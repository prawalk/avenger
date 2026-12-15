import io
import time
from pathlib import Path

import requests
from ddgs import DDGS
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
BOSSES_DIR = ROOT / "public" / "images" / "bosses"

CHROME_UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/131.0.0.0 Safari/537.36"
)
HEADERS = {"User-Agent": CHROME_UA, "Accept-Language": "en-US,en;q=0.9"}

NEGATIVE_SUFFIX = "-toy -figure -lego -funko -pokemon -cosplay -hottoys -hasbro -statue -anime"

BAD_URL_TOKENS = (
    "toy",
    "figure",
    "lego",
    "funko",
    "pokemon",
    "ebay",
    "amazon",
    "etsy",
    "sideshow",
    "hasbro",
    "hottoys",
    "shutterstock",
    "gettyimages",
    "alamy",
    "istockphoto",
    "dreamstime",
    "123rf",
)

BOSSES = [
    {
        "id": "thanos",
        "query": "Thanos Infinity War Endgame armor glowing Infinity Gauntlet MCU movie scene HD",
        "keywords": ["thanos", "infinity", "endgame", "gauntlet", "marvel"],
    },
    {
        "id": "ultron",
        "query": "Ultron Prime glowing red eyes Age of Ultron MCU movie scene HD",
        "keywords": ["ultron", "avengers", "age of ultron", "marvel"],
    },
    {
        "id": "hela",
        "query": "Hela Goddess of Death Thor Ragnarok MCU movie scene HD",
        "keywords": ["hela", "ragnarok", "thor", "cate blanchett", "marvel"],
    },
    {
        "id": "doctor-doom",
        "query": "Doctor Doom Marvel cinematic dark armor green cloak glowing magic HD",
        "keywords": ["doom", "doctor doom", "marvel", "latveria", "armor"],
    },
]


def fetch_boss_image(boss: dict) -> tuple[bool, int, int, float]:
    dest = BOSSES_DIR / f"{boss['id']}.jpg"
    full_query = f"{boss['query']} {NEGATIVE_SUFFIX}"

    with DDGS() as ddgs:
        results = list(ddgs.images(full_query, max_results=22))

    for item in results:
        url = item.get("image") or ""
        title = (item.get("title") or "").lower()
        combined = f"{title} {url.lower()}"
        if not url.startswith("http"):
            continue
        if any(tok in combined for tok in BAD_URL_TOKENS):
            continue
        if not any(kw in combined for kw in boss["keywords"]):
            continue
        try:
            resp = requests.get(url, headers=HEADERS, timeout=12, allow_redirects=True)
            if resp.status_code != 200 or len(resp.content) < 25000:
                continue
            ctype = resp.headers.get("content-type", "").lower()
            if "text/html" in ctype or "application/json" in ctype:
                continue
            with Image.open(io.BytesIO(resp.content)) as im:
                if im.width < 800 or im.height < 450 or (im.width / im.height) < 1.3:
                    continue
                buf = io.BytesIO()
                im.convert("RGB").save(buf, format="JPEG", quality=92)
                jpg = buf.getvalue()
                dest.write_bytes(jpg)
                return True, im.width, im.height, round(len(jpg) / 1024, 1)
        except Exception:
            continue

    return False, 0, 0, 0.0


def main():
    BOSSES_DIR.mkdir(parents=True, exist_ok=True)
    print("Fetching strict >=800x450 widescreen HD Boss images...\n")
    for boss in BOSSES:
        ok, w, h, kb = fetch_boss_image(boss)
        status = f"{w}x{h} ({kb:.1f} KB)" if ok else "FAILED"
        print(f"  [{boss['id']:<12}] -> {status}", flush=True)
        time.sleep(0.25)


if __name__ == "__main__":
    main()
