import io
import json
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

import requests
from ddgs import DDGS
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "images" / "interactive"
DATA_OUT = ROOT / "src" / "data" / "interactiveAssets.js"

CHROME_UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
)
HEADERS = {"User-Agent": CHROME_UA, "Accept-Language": "en-US,en;q=0.9"}

NEG_FILTERS = (
    "-toy -figure -lego -funko -cosplay -drawing -sketch -pixel "
    "-minecraft -roblox -pokemon -deviantart -ebay -amazon"
)

BAD_DOMAINS = (
    "deviantart",
    "ebay",
    "amazon",
    "pokemon",
    "lego",
    "fortnite",
    "roblox",
    "minecraft",
    "shutterstock",
    "gettyimages",
    "alamy",
    "istockphoto",
    "dreamstime",
    "123rf",
    "wallpaperalchemy",
)

SCENE_TARGETS = [
    ("loki-yggdrasil.jpg", "Loki season 2 finale Yggdrasil multiverse tree emerald green throne HD wallpaper", "/images/gallery/loki/1.jpg"),
    ("iron-man-armor.jpg", "Iron Man Mark 85 Endgame suit close up chest arc reactor MCU movie still HD", "/images/gallery/iron-man/1.jpg"),
    ("iron-man-xray.jpg", "Iron Man JARVIS holographic blueprint wireframe armor HUD screen MCU HD", "/images/gallery/iron-man/2.jpg"),
    ("black-panther-suit.jpg", "Black Panther vibranium suit glowing purple kinetic energy MCU movie still HD", "/images/gallery/black-panther/1.jpg"),
    ("thor-mjolnir-sky.jpg", "Thor Mjolnir lightning storm clouds Ragnarok Infinity War MCU scene HD", "/images/gallery/thor/1.jpg"),
    ("cap-corridor.jpg", "Captain America Steve Rogers shield elevator fight Winter Soldier MCU scene HD", "/images/gallery/captain-america/1.jpg"),
    ("strange-kamar-taj.jpg", "Doctor Strange Kamar-Taj New York Sanctum Sanctorum MCU movie scene HD", "/images/gallery/doctor-strange/1.jpg"),
    ("strange-mirror.jpg", "Doctor Strange Mirror Dimension NYC kaleidoscopic folding buildings MCU scene HD", "/images/gallery/doctor-strange/4.jpg"),
    ("wanda-westview.jpg", "Scarlet Witch WandaVision red chaos magic Westview Hex MCU movie scene HD", "/images/gallery/scarlet-witch/1.jpg"),
    ("hulk-vault.jpg", "Hulk Avengers Age of Ultron Hulk vs Hulkbuster destruction MCU scene HD", "/images/gallery/hulk/1.jpg"),
    ("hawkeye-rooftop.jpg", "Hawkeye Clint Barton Ronin rain night rooftop MCU Endgame movie scene HD", "/images/gallery/hawkeye/1.jpg"),
    ("widow-corridor.jpg", "Black Widow Red Room dark corridor stealth infiltration MCU movie scene HD", "/images/gallery/black-widow/1.jpg"),
    ("antman-quantum.jpg", "Ant-Man Quantum Realm glowing subatomic vortex MCU Quantumania movie scene HD", "/images/gallery/ant-man/1.jpg"),
    ("shangchi-talo.jpg", "Shang-Chi Ta Lo bamboo forest ten rings glowing golden MCU movie scene HD", "/images/gallery/shang-chi/1.jpg"),
    ("vision-mindstone.jpg", "Vision Avengers forehead Mind Stone golden glow close up MCU movie scene HD", "/images/gallery/vision/1.jpg"),
    ("bucky-arm.jpg", "Winter Soldier Bucky Barnes Wakandan vibranium metal arm MCU movie scene HD", "/images/gallery/winter-soldier/1.jpg"),
    ("sam-sky.jpg", "Falcon Sam Wilson Captain America flying clouds aerial wings MCU movie scene HD", "/images/gallery/sam-wilson/1.jpg"),
    ("marvel-nebula.jpg", "Captain Marvel Binary mode deep space glowing nebula MCU movie scene HD", "/images/gallery/captain-marvel/1.jpg"),
    ("starlord-milano.jpg", "Guardians of the Galaxy Milano cockpit space Star-Lord MCU movie scene HD", "/images/gallery/star-lord/1.jpg"),
    ("daredevil-rooftop.jpg", "Daredevil Matt Murdock Hell's Kitchen dark rain rooftop night MCU scene HD", "/images/gallery/daredevil/1.jpg"),
    ("moonknight-temple.jpg", "Moon Knight Egyptian desert night pyramid Khonshu temple MCU scene HD", "/images/gallery/moon-knight/1.jpg"),
    ("wolverine-steel.jpg", "Wolverine adamantium claws sparks Deadpool and Wolverine MCU movie scene HD", "/images/gallery/wolverine/1.jpg"),
    ("deadpool-dossier.jpg", "Deadpool Wade Wilson red suit katanas Deadpool and Wolverine MCU scene HD", "/images/gallery/deadpool/1.jpg"),
]


def is_valid_url(url: str, title: str) -> bool:
    u = url.lower()
    t = title.lower()
    if any(b in u for b in BAD_DOMAINS):
        return False
    if any(w in t for w in ("toy", "lego", "funko", "cosplay", "drawing", "sketch", "pixel", "minecraft")):
        return False
    return True


def fetch_one(filename: str, query: str, fallback_path: str) -> tuple[str, str, int, int, float, bool]:
    dest = OUT_DIR / filename
    if dest.exists():
        try:
            with Image.open(dest) as im:
                w, h = im.size
                if w >= 800 and h >= 450 and w > h:
                    return filename, f"/images/interactive/{filename}?v=1", w, h, dest.stat().st_size / 1024.0, True
        except Exception:
            pass

    full_q = f"{query} {NEG_FILTERS}"
    results = []
    try:
        with DDGS() as ddgs:
            results = list(ddgs.images(full_q, max_results=16))
    except Exception:
        results = []

    best_bytes = None
    best_dims = (0, 0)

    for r in results:
        url = r.get("image") or ""
        title = r.get("title") or ""
        if not url or not is_valid_url(url, title):
            continue
        rw = int(r.get("width") or 0)
        rh = int(r.get("height") or 0)
        if rw and rh and (rw < 800 or rh < 450 or rw <= rh):
            continue
        try:
            resp = requests.get(url, headers=HEADERS, timeout=10)
            if resp.status_code != 200 or len(resp.content) < 25_000:
                continue
            with Image.open(io.BytesIO(resp.content)) as im:
                w, h = im.size
                if w < 800 or h < 450 or w <= h:
                    continue
                rgb = im.convert("RGB")
                buf = io.BytesIO()
                rgb.save(buf, format="JPEG", quality=88, optimize=True)
                best_bytes = buf.getvalue()
                best_dims = (w, h)
                break
        except Exception:
            continue

    if best_bytes:
        dest.write_bytes(best_bytes)
        return (
            filename,
            f"/images/interactive/{filename}?v=1",
            best_dims[0],
            best_dims[1],
            len(best_bytes) / 1024.0,
            True,
        )

    return filename, fallback_path, 0, 0, 0.0, False


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    results_map = {}
    rows = []

    print(f"Downloading {len(SCENE_TARGETS)} high-resolution landscape interactive backdrops...\n")

    with ThreadPoolExecutor(max_workers=6) as pool:
        futs = {
            pool.submit(fetch_one, fname, q, fb): (fname, fb)
            for fname, q, fb in SCENE_TARGETS
        }
        for fut in as_completed(futs):
            fname, url_path, w, h, kb, ok = fut.result()
            key = fname.replace(".jpg", "")
            results_map[key] = url_path
            rows.append((fname, w, h, kb, ok))
            time.sleep(0.02)

    rows.sort(key=lambda r: r[0])
    ordered_map = {fname.replace(".jpg", ""): results_map[fname.replace(".jpg", "")] for fname, _, _ in SCENE_TARGETS}

    DATA_OUT.write_text(
        "export const INTERACTIVE_ASSETS = " + json.dumps(ordered_map, indent=2) + ";\n",
        encoding="utf-8",
    )

    print("=" * 84)
    print(f"{'FILENAME':<26} | {'RESOLUTION':<14} | {'SIZE (KB)':<10} | {'STATUS'}")
    print("-" * 84)
    for fname, w, h, kb, ok in rows:
        res_str = f"{w}x{h}" if ok else "FALLBACK"
        kb_str = f"{kb:.1f}" if ok else "—"
        st = "HD VERIFIED" if ok else "FALLBACK GALLERY"
        print(f"{fname:<26} | {res_str:<14} | {kb_str:<10} | {st}")
    print("=" * 84)
    ok_count = sum(1 for r in rows if r[4])
    print(f"Completed: {ok_count}/{len(rows)} HD interactive backdrops saved -> {DATA_OUT}")


if __name__ == "__main__":
    main()
