import io
import json
import re
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

import requests
from ddgs import DDGS
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
HEROES_JS = ROOT / "src" / "data" / "heroesData.js"
GALLERY_DIR = ROOT / "public" / "images" / "gallery"

CHROME_UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/131.0.0.0 Safari/537.36"
)
HEADERS = {"User-Agent": CHROME_UA, "Accept-Language": "en-US,en;q=0.9"}

NEG_FILTERS = "-toy -figure -lego -funko -cosplay -pokemon -anime -statue -merch -actionfigure -hottoys"

BAD_DOMAINS = (
    "pokemon",
    "bulbapedia",
    "lego",
    "fortnite",
    "roblox",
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
    "wallpaperalchemy",
)

BAD_TITLE_WORDS = ("toy", "figure", "cosplay", "lego", "funko", "statue", "anime", "pokemon")

HERO_GALLERY_QUERIES = {
    "black-panther": [
        "Black Panther T'Challa Wakanda suit glowing purple MCU movie scene HD",
        "Black Panther Civil War Avengers Infinity War battle still HD",
    ],
    "iron-man": [
        "Iron Man Tony Stark Mark 85 Endgame Infinity War movie scene HD",
        "Iron Man flying armor glowing arc reactor MCU movie still HD",
    ],
    "thor": [
        "Thor Odinson Stormbreaker lightning Ragnarok Infinity War movie scene HD",
        "Thor Avengers Endgame Mjolnir battle still HD",
    ],
    "captain-america": [
        "Captain America Steve Rogers shield Mjolnir Endgame Winter Soldier scene HD",
        "Captain America Avengers battle suit movie still HD",
    ],
    "spider-man": [
        "Spider-Man Tom Holland Iron Spider Homecoming No Way Home scene HD",
        "Spider-Man MCU Far From Home swinging suit still HD",
    ],
    "doctor-strange": [
        "Doctor Strange Benedict Cumberbatch eldritch magic portal MCU movie scene HD",
        "Doctor Strange Infinity War Multiverse of Madness movie still HD",
    ],
    "scarlet-witch": [
        "Scarlet Witch Wanda Maximoff chaos magic glowing red MCU movie scene HD",
        "Wanda Maximoff Endgame WandaVision Multiverse of Madness still HD",
    ],
    "hulk": [
        "Hulk Avengers Ragnarok Endgame roaring battle MCU movie scene HD",
        "Smart Hulk Bruce Banner Avengers movie still HD",
    ],
    "black-widow": [
        "Black Widow Natasha Romanoff Avengers Winter Soldier movie scene HD",
        "Black Widow Scarlett Johansson tactical suit MCU still HD",
    ],
    "ant-man": [
        "Ant-Man Scott Lang Quantum Realm helmet suit MCU movie scene HD",
        "Ant-Man Giant-Man Civil War Quantumania movie still HD",
    ],
    "captain-marvel": [
        "Captain Marvel Carol Danvers Binary glowing power MCU movie scene HD",
        "Captain Marvel Brie Larson Endgame Avengers movie still HD",
    ],
    "star-lord": [
        "Star-Lord Peter Quill Guardians of the Galaxy mask blasters scene HD",
        "Star-Lord Chris Pratt Infinity War Guardians Vol 3 still HD",
    ],
    "hawkeye": [
        "Hawkeye Clint Barton bow arrow Ronin Avengers MCU movie scene HD",
        "Hawkeye Jeremy Renner Endgame Civil War still HD",
    ],
    "shang-chi": [
        "Shang-Chi Ten Rings glowing gold Ta Lo dragon MCU movie scene HD",
        "Shang-Chi Simu Liu bus fight Macau still HD",
    ],
    "loki": [
        "Loki Tom Hiddleston Asgard TVA green magic MCU movie scene HD",
        "Loki Avengers Ragnarok Season 2 still HD",
    ],
    "vision": [
        "Vision Paul Bettany Mind Stone Avengers Age of Ultron Infinity War scene HD",
        "Vision WandaVision flying MCU movie still HD",
    ],
    "winter-soldier": [
        "Winter Soldier Bucky Barnes vibranium arm Captain America MCU scene HD",
        "Bucky Barnes Sebastian Stan Infinity War Falcon Winter Soldier still HD",
    ],
    "sam-wilson": [
        "Sam Wilson Captain America Falcon Vibranium wings shield MCU scene HD",
        "Sam Wilson Anthony Mackie Endgame Brave New World still HD",
    ],
    "daredevil": [
        "Daredevil Matt Murdock Charlie Cox red suit Hell's Kitchen MCU scene HD",
        "Daredevil Born Again hallway fight Netflix still HD",
    ],
    "moon-knight": [
        "Moon Knight Marc Spector Oscar Isaac ceremonial suit MCU scene HD",
        "Moon Knight Mr Knight glowing white eyes Egypt still HD",
    ],
    "wolverine": [
        "Wolverine Hugh Jackman yellow suit adamantium claws Deadpool Wolverine scene HD",
        "Wolverine Logan Deadpool and Wolverine movie still HD",
    ],
    "deadpool": [
        "Deadpool Ryan Reynolds Wade Wilson katanas Deadpool Wolverine scene HD",
        "Deadpool red suit TVA Marvel movie still HD",
    ],
}


def fetch_gallery_for_hero(hero_id: str, queries: list[str]) -> list[dict]:
    hero_dir = GALLERY_DIR / hero_id
    hero_dir.mkdir(parents=True, exist_ok=True)

    # Check if 4 valid >=1000px landscape images already exist
    existing = []
    for idx in range(1, 5):
        p = hero_dir / f"{idx}.jpg"
        if p.exists() and p.stat().st_size > 25000:
            try:
                with Image.open(p) as im:
                    if im.width >= 1000 and im.width > im.height:
                        existing.append(
                            {
                                "path": f"/images/gallery/{hero_id}/{idx}.jpg?v=1",
                                "w": im.width,
                                "h": im.height,
                                "kb": round(p.stat().st_size / 1024, 1),
                            }
                        )
            except Exception:
                pass
    if len(existing) == 4:
        return existing

    seen_urls = set()
    candidates = []
    keywords = set(hero_id.replace("-", " ").split() + ["marvel", "mcu", "avengers"])

    for q in queries:
        try:
            with DDGS() as ddgs:
                results = list(ddgs.images(f"{q} {NEG_FILTERS}", max_results=28))
            for item in results:
                u = item.get("image") or ""
                title = (item.get("title") or "").lower()
                combined = f"{title} {u.lower()}"
                if not u.startswith("http") or u in seen_urls:
                    continue
                if any(b in combined for b in BAD_DOMAINS) or any(bw in title for bw in BAD_TITLE_WORDS):
                    continue
                if any(kw in combined for kw in keywords):
                    seen_urls.add(u)
                    candidates.append(u)
        except Exception:
            continue
        time.sleep(0.2)

    saved = []
    seen_hashes = set()
    slot = 1
    for url in candidates:
        if slot > 4:
            break
        try:
            resp = requests.get(url, headers=HEADERS, timeout=12, allow_redirects=True)
            if resp.status_code != 200 or len(resp.content) < 30000:
                continue
            ctype = resp.headers.get("content-type", "").lower()
            if "text/html" in ctype or "application/json" in ctype:
                continue
            with Image.open(io.BytesIO(resp.content)) as im:
                if im.width < 1000 or im.height < 480 or im.width <= im.height:
                    continue
                # Deduplicate visually identical sizes/thumbnails
                sig = (im.width, im.height, len(resp.content) // 2048)
                if sig in seen_hashes:
                    continue
                seen_hashes.add(sig)

                dest = hero_dir / f"{slot}.jpg"
                buf = io.BytesIO()
                im.convert("RGB").save(buf, format="JPEG", quality=92)
                jpg = buf.getvalue()
                dest.write_bytes(jpg)
                saved.append(
                    {
                        "path": f"/images/gallery/{hero_id}/{slot}.jpg?v=1",
                        "w": im.width,
                        "h": im.height,
                        "kb": round(len(jpg) / 1024, 1),
                    }
                )
                slot += 1
        except Exception:
            continue

    return saved


def inject_gallery_into_heroes_js(gallery_map: dict[str, list[str]]):
    text = HEROES_JS.read_text(encoding="utf-8")
    hero_splits = re.split(r"(?=\n\s*id:\s*'[a-z-]+')", text)
    out = []
    for part in hero_splits:
        id_m = re.search(r"id:\s*'([^']+)'", part)
        if not id_m:
            out.append(part)
            continue
        hid = id_m.group(1)
        paths = gallery_map.get(hid, [])
        if not paths:
            out.append(part)
            continue

        # Remove existing gallery field if re-running
        cleaned = re.sub(r"\n\s*gallery:\s*\[[^\]]*\],?", "", part)
        gallery_js = ",\n".join([f"      '{p}'" for p in paths])
        replacement = f"    portraitUrl: '/images/heroes/{hid}.jpg?v=3',\n    gallery: [\n{gallery_js},\n    ],"
        cleaned = re.sub(
            rf"\s*portraitUrl:\s*'[^']+',",
            "\n" + replacement,
            cleaned,
            count=1,
        )
        out.append(cleaned)

    HEROES_JS.write_text("".join(out), encoding="utf-8")


def main():
    GALLERY_DIR.mkdir(parents=True, exist_ok=True)
    print("Fetching 4 landscape HD (>=1000px wide) stills for all 22 heroes...\n")

    gallery_map = {}
    with ThreadPoolExecutor(max_workers=4) as pool:
        futs = {
            pool.submit(fetch_gallery_for_hero, hid, qs): hid
            for hid, qs in HERO_GALLERY_QUERIES.items()
        }
        for fut in as_completed(futs):
            hid = futs[fut]
            items = fut.result()
            gallery_map[hid] = [x["path"] for x in items]
            dims_str = ", ".join([f"{x['w']}x{x['h']}" for x in items])
            print(f"  [{hid:<16}] -> {len(items)}/4 HD stills ({dims_str})", flush=True)

    inject_gallery_into_heroes_js(gallery_map)
    total = sum(len(v) for v in gallery_map.values())
    print(f"\nDone! Saved {total}/88 HD gallery photos and wired gallery arrays into heroesData.js.")


if __name__ == "__main__":
    main()
