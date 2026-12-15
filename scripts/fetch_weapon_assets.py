import io
import re
import time
from pathlib import Path

import requests
from ddgs import DDGS
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
HEROES_JS = ROOT / "src" / "data" / "heroesData.js"
WEAPONS_DIR = ROOT / "public" / "images" / "weapons"
SUITS_DIR = ROOT / "public" / "images" / "suits"

SUIT_QUERIES = {
    "black-panther": "Black Panther T'Challa vibranium suit glowing purple Wakanda",
    "iron-man": "Iron Man Mark 85 Endgame nanotech suit glowing arc reactor",
    "thor": "Thor Love and Thunder Endgame armor Stormbreaker Odinson",
    "captain-america": "Captain America Steve Rogers Endgame suit Chris Evans",
    "spider-man": "Spider-Man Iron Spider nanotech suit Tom Holland MCU",
    "doctor-strange": "Doctor Strange Sanctum robes Cloak of Levitation MCU",
    "scarlet-witch": "Scarlet Witch Wanda Maximoff crown suit Multiverse of Madness",
    "hulk": "Smart Hulk Avengers Endgame suit Professor Hulk MCU",
    "black-widow": "Black Widow Natasha Romanoff white snow suit tactical MCU",
    "ant-man": "Ant-Man Scott Lang Quantumania suit glowing red helmet",
    "captain-marvel": "Captain Marvel Carol Danvers Starforce Avengers Endgame suit",
    "star-lord": "Star-Lord Peter Quill Ravager jacket mask Guardians of the Galaxy",
    "hawkeye": "Hawkeye Clint Barton tactical suit Ronin Endgame MCU",
    "shang-chi": "Shang-Chi red dragon scale armor Ta Lo MCU",
    "loki": "Loki God of Stories green horns Asgardian armor MCU",
    "vision": "Vision vibranium synthezoid Mind Stone Avengers Age of Ultron",
    "winter-soldier": "Winter Soldier Bucky Barnes Wakandan arm tactical suit Falcon",
    "sam-wilson": "Sam Wilson Captain America white Vibranium wings suit Falcon",
    "daredevil": "Daredevil Charlie Cox red armored devil suit Born Again",
    "moon-knight": "Moon Knight Oscar Isaac ceremonial white mummy armor",
    "wolverine": "Wolverine Hugh Jackman yellow blue suit Deadpool and Wolverine",
    "deadpool": "Deadpool Ryan Reynolds red black suit Deadpool and Wolverine",
}

CHROME_UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/131.0.0.0 Safari/537.36"
)
HEADERS = {"User-Agent": CHROME_UA, "Accept-Language": "en-US,en;q=0.9"}

NEGATIVE_SUFFIX = (
    "Marvel MCU movie scene HD "
    "-pokemon -anime -lego -fortnite -funko -cosplay -toy -figure "
    "-actionfigure -hottoys -hasbro -marvellegends -statue -minecraft -roblox"
)

BAD_URL_TOKENS = (
    "pokemon",
    "bulbapedia",
    "serebii",
    "lego",
    "fortnite",
    "roblox",
    "ebay",
    "amazon",
    "bigbadtoystore",
    "sideshow",
    "hasbro",
    "hottoys",
    "toyark",
    "shutterstock",
    "gettyimages",
    "alamy",
    "istockphoto",
    "dreamstime",
    "123rf",
    "wallpaperalchemy",
    "merchoid",
    "walmart",
    "target.com",
    "etsy.com",
)

BAD_TITLE_TOKENS = (
    "pokemon",
    "hot toys",
    "action figure",
    "marvel legends",
    "sixth scale",
    "1/6 scale",
    "hasbro",
    "funko",
    "cosplay",
    "lego",
    "statue",
    "toy ",
    "replica",
    "unboxing",
    "collectible",
    "anime",
)

# Explicit high-accuracy MCU scene queries per <hero-id>-<weapon-slug>
CUSTOM_QUERIES = {
    "black-panther-vibranium-panther-habit": "Black Panther vibranium suit glowing purple Wakanda",
    "black-panther-kimoyo-beads": "Kimoyo Beads Black Panther Shuri Wakanda bracelet",
    "black-panther-anti-metal-vibranium-claws": "Black Panther claws extended vibranium suit",
    "iron-man-mark-lxxxv-nanotech-armor": "Iron Man Mark 85 Endgame suit nanotech armor",
    "iron-man-new-element-arc-reactor": "Iron Man Arc Reactor glowing blue chest Tony Stark",
    "iron-man-friday-tactical-hud": "Iron Man JARVIS FRIDAY helmet HUD display Tony Stark",
    "thor-stormbreaker": "Thor Stormbreaker axe Infinity War Endgame",
    "thor-mjolnir": "Thor Mjolnir hammer glowing lightning Ragnarok Endgame",
    "thor-asgardian-storm-plate": "Thor Infinity War armor stormbreaker lightning",
    "captain-america-proto-adamantium-vibranium-shield": "Captain America Vibranium shield Endgame close up",
    "captain-america-scale-mail-tactical-uniform": "Captain America Endgame suit armor Steve Rogers",
    "captain-america-compass-peggy-portrait": "Captain America Peggy Carter compass Endgame",
    "spider-man-dual-web-shooters": "Spider-Man web shooters wrist Tom Holland Homecoming",
    "spider-man-iron-spider-nanotech-suit": "Iron Spider suit Tom Holland glowing eyes Infinity War",
    "spider-man-edith-tactical-glasses": "Peter Parker EDITH glasses Spider-Man Far From Home",
    "doctor-strange-sling-ring": "Doctor Strange Sling Ring golden sparks portal",
    "doctor-strange-cloak-of-levitation": "Doctor Strange Cloak of Levitation flying Sanctum",
    "doctor-strange-eye-of-agamotto": "Eye of Agamotto Time Stone glowing green Doctor Strange",
    "scarlet-witch-chaos-magic-hex-bolts": "Scarlet Witch Wanda Maximoff red chaos magic hands glowing",
    "scarlet-witch-crown-of-the-scarlet-witch": "Scarlet Witch crown Darkhold WandaVision Multiverse of Madness",
    "scarlet-witch-mind-warp-telekinesis": "Wanda Maximoff Scarlet Witch glowing red eyes Endgame",
    "hulk-gamma-infused-physiology": "Hulk roaring Avengers gamma green muscles",
    "hulk-stark-nano-gauntlet-interface": "Smart Hulk Nano Gauntlet Infinity Stones Endgame",
    "hulk-inhibitor-lab-suit": "Smart Hulk Bruce Banner Avengers Endgame",
    "black-widow-widows-bite-gauntlets": "Black Widow glowing blue Widow Bite gauntlets",
    "black-widow-dual-shock-batons": "Black Widow glowing blue shock batons Infinity War",
    "black-widow-stealth-infiltration-suit": "Black Widow Natasha Romanoff white tactical suit",
    "ant-man-pym-particle-regulator-suit": "Ant-Man suit glowing red Pym Particles Quantumania",
    "ant-man-emp-ant-control-helmet": "Ant-Man helmet glowing red visor Scott Lang",
    "ant-man-pym-shrink-grow-discs": "Ant-Man Pym particles Quantum Realm glowing",
    "captain-marvel-binary-photon-absorption": "Captain Marvel binary mode glowing golden energy",
    "captain-marvel-kree-modified-tactical-suit": "Captain Marvel Carol Danvers suit Endgame",
    "captain-marvel-quantum-tuned-pager": "Nick Fury Captain Marvel pager Infinity War",
    "star-lord-dual-quad-blasters": "Star-Lord shooting Quad Blasters Guardians of the Galaxy",
    "star-lord-star-lord-retractable-helmet": "Star-Lord glowing red eyes helmet Guardians of the Galaxy",
    "star-lord-sony-walkman-tps-l2-jet-boots": "Star-Lord Walkman Awesome Mix Guardians of the Galaxy",
    "hawkeye-recurve-bow-trick-arrows": "Hawkeye Clint Barton bow arrow Avengers Endgame",
    "hawkeye-ronin-katana": "Hawkeye Ronin katana sword Tokyo Avengers Endgame",
    "hawkeye-stark-tactical-quiver-visor": "Hawkeye quiver trick arrows Clint Barton",
    "shang-chi-the-ten-rings": "Shang-Chi Ten Rings glowing golden rings",
    "shang-chi-dragon-scale-armor": "Shang-Chi dragon scale red armor Ta Lo",
    "shang-chi-dragon-scale-bo-staff": "Shang-Chi fighting Ta Lo Great Protector",
    "loki-laevateinn-dual-daggers": "Loki holding twin daggers glowing green",
    "loki-chitauri-mind-scepter": "Loki scepter glowing blue Mind Stone Avengers",
    "loki-tva-tempad": "Loki TVA TemPad golden hologram",
    "vision-mind-stone-solar-beam": "Vision Mind Stone beam forehead Avengers",
    "vision-synthezoid-vibranium-body": "Vision Avengers Age of Ultron Infinity War",
    "vision-synthesized-phase-cape": "Vision flying yellow cape Avengers",
    "winter-soldier-wakandan-vibranium-arm": "Bucky Barnes Winter Soldier black gold vibranium arm",
    "winter-soldier-tactical-marksman-rifle": "Bucky Barnes Winter Soldier Infinity War rifle",
    "winter-soldier-gerber-combat-knife": "Winter Soldier knife fight Captain America highway",
    "sam-wilson-exo-7-vibranium-wings": "Sam Wilson Captain America Vibranium wings flying",
    "sam-wilson-captain-americas-shield": "Sam Wilson holding Captain America shield",
    "sam-wilson-redwing-drone": "Falcon Redwing drone flying Civil War",
    "daredevil-billy-clubs-grappling-batons": "Daredevil Charlie Cox holding billy clubs Netflix",
    "daredevil-armored-devil-suit": "Daredevil Charlie Cox red suit Netflix",
    "daredevil-sonar-acoustic-cowl": "Daredevil Charlie Cox mask helmet close up",
    "moon-knight-crescent-darts": "Moon Knight throwing crescent blade glowing white",
    "moon-knight-khonshu-ceremonial-armor": "Moon Knight Oscar Isaac ceremonial suit cape",
    "moon-knight-mr-knights-truncheons": "Mr Knight Moon Knight white suit glowing truncheons",
    "wolverine-adamantium-claws": "Wolverine adamantium claws extended Deadpool and Wolverine",
    "wolverine-mutant-healing-factor": "Wolverine Logan Hugh Jackman Deadpool and Wolverine",
    "wolverine-classic-yellow-blue-cowl-suit": "Wolverine yellow suit mask cowl Deadpool and Wolverine",
    "deadpool-twin-adamantium-katanas": "Deadpool twin katanas Deadpool and Wolverine",
    "deadpool-dual-desert-eagles": "Deadpool holding gold guns pistols",
    "deadpool-tva-tempad-red-suit": "Deadpool red suit TVA Deadpool and Wolverine",
}


def slugify(text: str) -> str:
    s = text.lower().replace("'", "")
    s = re.sub(r"[^a-z0-9]+", "-", s)
    return s.strip("-")


def parse_heroes_and_gear() -> list[dict]:
    content = HEROES_JS.read_text(encoding="utf-8")
    hero_blocks = re.split(r"(?=\n\s*id:\s*'[a-z-]+')", content)
    parsed = []
    for block in hero_blocks:
        id_m = re.search(r"id:\s*'([^']+)'", block)
        alias_m = re.search(r"alias:\s*'([^']+)'", block)
        gear_m = re.search(r"gear:\s*\[(.*?)\],\s*\n\s*speechConfig", block, re.S)
        if not (id_m and alias_m and gear_m):
            continue
        hero_id = id_m.group(1)
        hero_alias = alias_m.group(1)
        names = re.findall(r"name:\s*(?:'([^']+)'|\"([^\"]+)\")", gear_m.group(1))
        for single, double in names:
            w_name = single or double
            w_slug = slugify(w_name)
            parsed.append(
                {
                    "hero_id": hero_id,
                    "hero_alias": hero_alias,
                    "weapon_name": w_name,
                    "weapon_slug": w_slug,
                    "key": f"{hero_id}-{w_slug}",
                }
            )
    return parsed


def is_clean_candidate(res: dict, hero_keywords: set[str]) -> bool:
    url = (res.get("image") or "").lower()
    title = (res.get("title") or "").lower()
    combined = f"{title} {url}"
    if not url.startswith("http"):
        return False
    if any(tok in url for tok in BAD_URL_TOKENS):
        return False
    if any(tok in title for tok in BAD_TITLE_TOKENS):
        return False
    # Require hero/MCU keyword match so off-topic hits (like Pokemon) are rejected
    return any(kw in combined for kw in hero_keywords)


def download_widescreen_hd(candidates: list[dict], dest: Path, min_w: int = 800, min_h: int = 450) -> tuple[bool, int, int, float]:
    for res in candidates:
        url = res.get("image") or ""
        try:
            resp = requests.get(url, headers=HEADERS, timeout=12, allow_redirects=True)
            if resp.status_code != 200 or len(resp.content) < 25000:
                continue
            ctype = resp.headers.get("content-type", "").lower()
            if "text/html" in ctype or "application/json" in ctype:
                continue
            with Image.open(io.BytesIO(resp.content)) as im:
                if im.width < min_w or im.height < min_h or (im.width / im.height) < 1.25:
                    continue
                rgb = im.convert("RGB")
                buf = io.BytesIO()
                rgb.save(buf, format="JPEG", quality=92)
                jpg = buf.getvalue()
                if len(jpg) < 20480:
                    continue
                dest.write_bytes(jpg)
                return True, im.width, im.height, round(len(jpg) / 1024, 1)
        except Exception:
            continue
    return False, 0, 0, 0.0


def fetch_suit(hero_id: str, hero_alias: str) -> tuple[bool, int, int, float, str]:
    dest = SUITS_DIR / f"{hero_id}-suit.jpg"
    if dest.exists() and dest.stat().st_size > 20480:
        with Image.open(dest) as im:
            if im.width >= 1000 and im.width >= im.height:
                return True, im.width, im.height, round(dest.stat().st_size / 1024, 1), "Cached"

    base_q = SUIT_QUERIES.get(hero_id, f"{hero_alias} MCU suit armor costume")
    queries = [
        f"{base_q} {NEGATIVE_SUFFIX}",
        f"{hero_alias} costume suit full body MCU still {NEGATIVE_SUFFIX}",
    ]
    hero_words = [
        w.lower()
        for w in hero_alias.replace("(", " ").replace(")", " ").replace("-", " ").split()
        if len(w) > 2
    ]
    hero_keywords = set(hero_words + ["avengers", "marvel", "mcu", "endgame", "suit"])

    for q in queries:
        try:
            with DDGS() as ddgs:
                results = list(ddgs.images(q, max_results=26))
        except Exception:
            continue

        clean = [r for r in results if is_clean_candidate(r, hero_keywords)]
        ok, w, h, kb = download_widescreen_hd(clean, dest, min_w=1000, min_h=500)
        if ok:
            return True, w, h, kb, "DDG 1000+"
        time.sleep(0.2)

    return False, 0, 0, 0.0, "FAILED"


def fetch_weapon(item: dict) -> tuple[bool, int, int, float, str]:
    dest = WEAPONS_DIR / f"{item['key']}.jpg"
    if dest.exists() and dest.stat().st_size > 20480:
        with Image.open(dest) as im:
            if im.width >= 800 and im.height >= 450 and im.width >= im.height:
                return True, im.width, im.height, round(dest.stat().st_size / 1024, 1), "Cached"

    base_q = CUSTOM_QUERIES.get(
        item["key"],
        f"{item['weapon_name']} {item['hero_alias']}",
    )
    queries = [
        f"{base_q} {NEGATIVE_SUFFIX}",
        f"{item['hero_alias']} {item['weapon_name']} MCU movie wallpaper {NEGATIVE_SUFFIX}",
    ]

    hero_words = [
        w.lower()
        for w in item["hero_alias"].replace("(", " ").replace(")", " ").replace("-", " ").split()
        if len(w) > 2
    ]
    hero_keywords = set(hero_words + ["avengers", "marvel", "mcu", "endgame", "infinity"])

    for q in queries:
        try:
            with DDGS() as ddgs:
                results = list(ddgs.images(q, max_results=24))
        except Exception:
            continue

        clean = [r for r in results if is_clean_candidate(r, hero_keywords)]
        ok, w, h, kb = download_widescreen_hd(clean, dest)
        if ok:
            return True, w, h, kb, "DDG HD"
        time.sleep(0.2)

    return False, 0, 0, 0.0, "FAILED"


def main():
    WEAPONS_DIR.mkdir(parents=True, exist_ok=True)
    SUITS_DIR.mkdir(parents=True, exist_ok=True)
    items = parse_heroes_and_gear()
    print(f"Checking >=800x450 weapons ({len(items)}) + downloading >=1000px suits (22)...\n")

    rows = []
    for idx, item in enumerate(items, 1):
        ok, w, h, kb, note = fetch_weapon(item)
        rows.append((f"{item['key']}.jpg", ok, w, h, kb, note))
        if note != "Cached":
            print(f"[W {idx:02d}/{len(items)}] {item['key']} -> {note}", flush=True)
            time.sleep(0.15)

    seen_heroes = []
    seen_set = set()
    for item in items:
        if item["hero_id"] not in seen_set:
            seen_set.add(item["hero_id"])
            seen_heroes.append((item["hero_id"], item["hero_alias"]))

    suit_rows = []
    for idx, (hid, halias) in enumerate(seen_heroes, 1):
        print(f"[SUIT {idx:02d}/{len(seen_heroes)}] {hid}-suit.jpg...", flush=True)
        ok, w, h, kb, note = fetch_suit(hid, halias)
        suit_rows.append((f"{hid}-suit.jpg", ok, w, h, kb, note))
        time.sleep(0.15)

    print("\n" + "=" * 100)
    print(f"{'SUIT FILE':<52} | {'RES':>11} | {'SIZE':>8} | STATUS")
    print("-" * 100)
    for fname, ok, w, h, kb, note in suit_rows:
        res_s = f"{w}x{h}" if ok else "REJECTED"
        size_s = f"{kb:.1f} KB" if ok else "FAILED"
        print(f"{fname:<52} | {res_s:>11} | {size_s:>8} | {note}")
    print("=" * 100)
    w_ok = sum(1 for _, ok, _, _, _, _ in rows if ok)
    s_ok = sum(1 for _, ok, _, _, _, _ in suit_rows if ok)
    print(f"Summary: {w_ok}/{len(rows)} weapon images, {s_ok}/{len(suit_rows)} HD suit images (>=1000px wide)")


if __name__ == "__main__":
    main()
