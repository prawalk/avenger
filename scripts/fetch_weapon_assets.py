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

CHROME_UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/131.0.0.0 Safari/537.36"
)
HEADERS = {"User-Agent": CHROME_UA, "Accept-Language": "en-US,en;q=0.9"}

BAD_DOMAINS = (
    "shutterstock.com",
    "gettyimages.com",
    "alamy.com",
    "istockphoto.com",
    "dreamstime.com",
    "123rf.com",
    "wallpaperalchemy.com",
)
BAD_TERMS = ("lego", "funko", "minecraft", "roblox", "fortnite", "kratos", "god of war")

# Precision MCU queries per <hero-id>-<weapon-slug>
CUSTOM_QUERIES = {
    "black-panther-vibranium-panther-habit": "Black Panther Vibranium suit glowing purple MCU movie",
    "black-panther-kimoyo-beads": "Kimoyo Beads Black Panther Wakanda bracelet MCU",
    "black-panther-anti-metal-vibranium-claws": "Black Panther claws Vibranium close up MCU movie",
    "iron-man-mark-lxxxv-nanotech-armor": "Mark 85 Iron Man armor Endgame close up MCU",
    "iron-man-new-element-arc-reactor": "Iron Man Arc Reactor glowing blue MCU",
    "iron-man-friday-tactical-hud": "Iron Man JARVIS FRIDAY helmet HUD display MCU",
    "thor-stormbreaker": "Thor Stormbreaker axe Infinity War Endgame prop close up",
    "thor-mjolnir": "Mjolnir hammer Thor MCU close up lightning",
    "thor-asgardian-storm-plate": "Thor Infinity War armor glowing lightning MCU",
    "captain-america-proto-adamantium-vibranium-shield": "Captain America Vibranium shield MCU close up",
    "captain-america-scale-mail-tactical-uniform": "Captain America Endgame suit armor close up MCU",
    "captain-america-compass-peggy-portrait": "Captain America Peggy Carter compass movie",
    "spider-man-dual-web-shooters": "Spider-Man web shooters MCU close up",
    "spider-man-iron-spider-nanotech-suit": "Iron Spider suit MCU glowing eyes",
    "spider-man-edith-tactical-glasses": "EDITH glasses Spider-Man Tony Stark MCU",
    "doctor-strange-sling-ring": "Doctor Strange Sling Ring portal sparks MCU",
    "doctor-strange-cloak-of-levitation": "Cloak of Levitation Doctor Strange MCU",
    "doctor-strange-eye-of-agamotto": "Eye of Agamotto Time Stone MCU glowing",
    "scarlet-witch-chaos-magic-hex-bolts": "Scarlet Witch red chaos magic hands glowing MCU",
    "scarlet-witch-crown-of-the-scarlet-witch": "Scarlet Witch crown WandaVision Multiverse of Madness",
    "scarlet-witch-mind-warp-telekinesis": "Wanda Maximoff Scarlet Witch glowing red eyes MCU",
    "hulk-gamma-infused-physiology": "Hulk gamma green Avengers MCU close up",
    "hulk-stark-nano-gauntlet-interface": "Nano Gauntlet Hulk Endgame Infinity Stones MCU",
    "hulk-inhibitor-lab-suit": "Smart Hulk Avengers Endgame suit MCU",
    "black-widow-widows-bite-gauntlets": "Black Widow gauntlets glowing blue Widows Bite MCU",
    "black-widow-dual-shock-batons": "Black Widow shock batons glowing blue MCU",
    "black-widow-stealth-infiltration-suit": "Black Widow tactical suit Natasha Romanoff MCU",
    "ant-man-pym-particle-regulator-suit": "Ant-Man suit glowing red Pym Particles MCU",
    "ant-man-emp-ant-control-helmet": "Ant-Man helmet glowing red visor MCU close up",
    "ant-man-pym-shrink-grow-discs": "Ant-Man Pym particle discs red blue MCU",
    "captain-marvel-binary-photon-absorption": "Captain Marvel binary mode glowing energy MCU",
    "captain-marvel-kree-modified-tactical-suit": "Captain Marvel suit red blue gold MCU",
    "captain-marvel-quantum-tuned-pager": "Captain Marvel pager Nick Fury Infinity War MCU",
    "star-lord-dual-quad-blasters": "Star-Lord Quad Blasters Guardians of the Galaxy",
    "star-lord-star-lord-retractable-helmet": "Star-Lord helmet glowing red eyes Guardians of the Galaxy",
    "star-lord-sony-walkman-tps-l2-jet-boots": "Star-Lord Walkman Awesome Mix Guardians of the Galaxy",
    "hawkeye-recurve-bow-trick-arrows": "Hawkeye recurve bow trick arrows Avengers MCU",
    "hawkeye-ronin-katana": "Hawkeye Ronin katana sword Avengers Endgame MCU",
    "hawkeye-stark-tactical-quiver-visor": "Hawkeye mechanical quiver arrows Avengers MCU",
    "shang-chi-the-ten-rings": "Shang-Chi Ten Rings glowing gold MCU movie",
    "shang-chi-dragon-scale-armor": "Shang-Chi dragon scale armor suit Ta Lo MCU",
    "shang-chi-dragon-scale-bo-staff": "Shang-Chi dragon scale staff Ta Lo MCU",
    "loki-laevateinn-dual-daggers": "Loki twin daggers knives Asgardian MCU",
    "loki-chitauri-mind-scepter": "Loki scepter Mind Stone glowing blue Avengers MCU",
    "loki-tva-tempad": "TVA TemPad Loki series prop close up",
    "vision-mind-stone-solar-beam": "Vision Mind Stone beam forehead Avengers MCU",
    "vision-synthezoid-vibranium-body": "Vision Avengers Infinity War close up Vibranium MCU",
    "vision-synthesized-phase-cape": "Vision yellow cape Avengers Age of Ultron MCU",
    "winter-soldier-wakandan-vibranium-arm": "Winter Soldier Bucky Wakandan black gold vibranium arm MCU",
    "winter-soldier-tactical-marksman-rifle": "Winter Soldier Bucky rifle Infinity War MCU",
    "winter-soldier-gerber-combat-knife": "Winter Soldier knife flip combat scene Captain America",
    "sam-wilson-exo-7-vibranium-wings": "Sam Wilson Captain America Vibranium wings suit MCU",
    "sam-wilson-captain-americas-shield": "Sam Wilson holding Captain America shield MCU",
    "sam-wilson-redwing-drone": "Falcon Redwing drone Civil War Falcon Winter Soldier MCU",
    "daredevil-billy-clubs-grappling-batons": "Daredevil billy club batons red suit MCU",
    "daredevil-armored-devil-suit": "Daredevil red armored suit helmet close up",
    "daredevil-sonar-acoustic-cowl": "Daredevil mask helmet red horns close up",
    "moon-knight-crescent-darts": "Moon Knight crescent dart blade chest emblem MCU",
    "moon-knight-khonshu-ceremonial-armor": "Moon Knight ceremonial mummy wrap suit MCU",
    "moon-knight-mr-knights-truncheons": "Mr Knight Moon Knight glowing truncheons white suit",
    "wolverine-adamantium-claws": "Wolverine adamantium claws close up Deadpool Wolverine",
    "wolverine-mutant-healing-factor": "Wolverine Logan battle scarred Deadpool Wolverine movie",
    "wolverine-classic-yellow-blue-cowl-suit": "Wolverine yellow blue mask cowl Deadpool Wolverine",
    "deadpool-twin-adamantium-katanas": "Deadpool twin katanas back Deadpool Wolverine movie",
    "deadpool-dual-desert-eagles": "Deadpool gold Desert Eagle pistols Deadpool movie",
    "deadpool-tva-tempad-red-suit": "Deadpool red suit TVA Deadpool Wolverine movie",
}


def slugify(text: str) -> str:
    s = text.lower().replace("'", "")
    s = re.sub(r"[^a-z0-9]+", "-", s)
    return s.strip("-")


def parse_heroes_and_gear() -> list[dict]:
    content = HEROES_JS.read_text(encoding="utf-8")
    # Split hero blocks by id: '...'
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


def download_weapon_image(item: dict) -> tuple[bool, float, str]:
    filename = f"{item['key']}.jpg"
    dest = WEAPONS_DIR / filename

    if dest.exists() and dest.stat().st_size > 20480:
        return True, round(dest.stat().st_size / 1024, 1), "Cached (>20KB)"

    query = CUSTOM_QUERIES.get(
        item["key"],
        f"{item['weapon_name']} {item['hero_alias']} MCU movie close up HD wallpaper",
    )

    try:
        with DDGS() as ddgs:
            results = list(ddgs.images(query, max_results=16))
    except Exception as exc:
        return False, 0.0, f"DDGS error: {exc}"

    hero_words = [w.lower() for w in item["hero_alias"].replace("-", " ").split() if len(w) > 2]
    weapon_words = [w.lower() for w in item["weapon_name"].replace("-", " ").split() if len(w) > 3]
    keywords = set(hero_words + weapon_words + ["marvel", "mcu", "avengers", "endgame", "infinity", "wakanda"])

    filtered = []
    for res in results:
        url = res.get("image") or ""
        title = (res.get("title") or "").lower()
        combined = f"{title} {url.lower()}"
        if not url.startswith("http"):
            continue
        if any(bad in combined for bad in BAD_DOMAINS) or any(bt in title for bt in BAD_TERMS):
            continue
        if any(kw in combined for kw in keywords):
            filtered.append(res)

    candidates = filtered if filtered else results
    for res in candidates:
        url = res.get("image") or ""
        if not url.startswith("http"):
            continue
        if any(bad in url.lower() for bad in BAD_DOMAINS):
            continue
        try:
            resp = requests.get(url, headers=HEADERS, timeout=12, allow_redirects=True)
            if resp.status_code != 200:
                continue
            ctype = resp.headers.get("content-type", "").lower()
            if "text/html" in ctype or "application/json" in ctype:
                continue
            raw = resp.content
            if len(raw) < 20480:
                continue
            with Image.open(io.BytesIO(raw)) as im:
                if im.width < 320 or im.height < 180:
                    continue
                rgb = im.convert("RGB")
                buf = io.BytesIO()
                rgb.save(buf, format="JPEG", quality=92)
                jpg_bytes = buf.getvalue()
                if len(jpg_bytes) <= 20480:
                    buf = io.BytesIO()
                    rgb.save(buf, format="JPEG", quality=98)
                    jpg_bytes = buf.getvalue()
                if len(jpg_bytes) <= 20480:
                    continue
                dest.write_bytes(jpg_bytes)
                return True, round(len(jpg_bytes) / 1024, 1), f"DDG ({im.width}x{im.height})"
        except Exception:
            continue

    return False, 0.0, "No valid >20KB image"


def main():
    WEAPONS_DIR.mkdir(parents=True, exist_ok=True)
    items = parse_heroes_and_gear()
    print(f"Found {len(items)} weapon/gear modules in heroesData.js\n")

    rows = []
    for idx, item in enumerate(items, 1):
        print(f"[{idx:02d}/{len(items)}] {item['key']}...", flush=True)
        ok, kb, note = download_weapon_image(item)
        rows.append((f"{item['key']}.jpg", ok, kb, note))
        time.sleep(0.25)

    print("\n" + "=" * 90)
    print(f"{'WEAPON IMAGE FILE':<52} | {'SIZE':>8} | STATUS")
    print("-" * 90)
    for fname, ok, kb, note in rows:
        size_s = f"{kb:.1f} KB" if ok else "FAILED"
        print(f"{fname:<52} | {size_s:>8} | {note}")
    print("=" * 90)
    ok_count = sum(1 for _, ok, _, _ in rows if ok)
    print(f"Total: {ok_count}/{len(rows)} weapon images downloaded (>20KB)")


if __name__ == "__main__":
    main()
