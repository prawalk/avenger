import io
import os
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path
from urllib.parse import quote_plus

import requests
from PIL import Image

from ddgs import DDGS

ROOT = Path(__file__).resolve().parent.parent
IMAGES_DIR = ROOT / "public" / "images" / "heroes"
AUDIO_DIR = ROOT / "public" / "audio"

CHROME_UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/131.0.0.0 Safari/537.36"
)

HEADERS = {
    "User-Agent": CHROME_UA,
    "Accept-Language": "en-US,en;q=0.9",
}

HEROES = [
    {
        "id": "black-panther",
        "image_query": "Black Panther vibranium suit glowing purple movie scene wallpaper",
        "keywords": ["black panther", "panther", "wakanda", "tchalla", "t'challa"],
        "audio_queries": ["wakanda forever", "black panther"],
        "yt_query": "black panther wakanda forever movie clip",
    },
    {
        "id": "iron-man",
        "image_query": "Iron Man Mark 85 Endgame suit glowing arc reactor movie still",
        "keywords": ["iron man", "mark 85", "mark lxxxv", "stark", "endgame"],
        "audio_queries": ["i am iron man", "iron man"],
        "yt_query": "i am iron man endgame movie clip",
    },
    {
        "id": "thor",
        "image_query": "Thor Infinity War Stormbreaker lightning eyes movie scene",
        "keywords": ["thor", "stormbreaker", "infinity war", "odinson", "lightning"],
        "audio_queries": ["bring me thanos", "thor"],
        "yt_query": "thor bring me thanos infinity war clip",
    },
    {
        "id": "captain-america",
        "image_query": "Captain America holding Mjolnir shield Endgame movie scene",
        "keywords": ["captain america", "mjolnir", "steve rogers", "endgame", "avengers"],
        "audio_queries": ["avengers assemble", "i can do this all day"],
        "yt_query": "captain america avengers assemble endgame clip",
    },
    {
        "id": "spider-man",
        "image_query": "Spider-Man Iron Spider suit MCU movie scene HD",
        "keywords": ["spider-man", "spiderman", "iron spider", "peter parker", "marvel"],
        "audio_queries": ["mr stark i dont feel so good", "mr stark i don't feel so good", "spider man"],
        "yt_query": "spider man mr stark i don't feel so good clip",
    },
    {
        "id": "doctor-strange",
        "image_query": "Doctor Strange multiple arms Infinity War movie scene HD",
        "keywords": ["doctor strange", "strange", "infinity war", "cumberbatch", "marvel"],
        "audio_queries": ["dormammu ive come to bargain", "dormammu i've come to bargain", "doctor strange"],
        "yt_query": "doctor strange dormammu i've come to bargain clip",
    },
    {
        "id": "scarlet-witch",
        "image_query": "Scarlet Witch red chaos magic glowing eyes MCU movie scene",
        "keywords": ["scarlet witch", "wanda", "maximoff", "chaos", "marvel"],
        "audio_queries": ["scarlet witch", "you took everything from me", "wanda maximoff"],
        "yt_query": "scarlet witch you took everything from me endgame clip",
    },
    {
        "id": "hulk",
        "image_query": "Hulk Avengers MCU roaring action scene HD",
        "keywords": ["hulk", "avengers", "banner", "marvel", "ragnarok"],
        "audio_queries": ["hulk smash", "always angry hulk"],
        "yt_query": "hulk smash avengers movie clip",
    },
    {
        "id": "black-widow",
        "image_query": "Black Widow MCU suit action pose movie still",
        "keywords": ["black widow", "natasha", "romanoff", "avengers", "scarlett"],
        "audio_queries": ["black widow", "natasha romanoff"],
        "yt_query": "black widow mcu iconic quote clip",
    },
    {
        "id": "ant-man",
        "image_query": "Ant-Man helmet glowing suit MCU movie scene",
        "keywords": ["ant-man", "ant man", "antman", "scott lang", "marvel"],
        "audio_queries": ["ant man", "scott lang"],
        "yt_query": "ant man mcu movie quote clip",
    },
    {
        "id": "captain-marvel",
        "image_query": "Captain Marvel binary mode glowing power MCU movie scene",
        "keywords": ["captain marvel", "carol danvers", "binary", "brie larson", "marvel"],
        "audio_queries": ["captain marvel", "higher further faster"],
        "yt_query": "captain marvel higher further faster movie clip",
    },
    {
        "id": "star-lord",
        "image_query": "Star-Lord glowing red eyes mask Guardians of the Galaxy scene",
        "keywords": ["star-lord", "star lord", "starlord", "quill", "guardians"],
        "audio_queries": ["star lord", "guardians of the galaxy"],
        "yt_query": "star lord dance off bro guardians clip",
    },
]

BAD_DOMAINS = (
    "shutterstock.com",
    "gettyimages.com",
    "alamy.com",
    "istockphoto.com",
    "dreamstime.com",
    "123rf.com",
    "wikia.nocookie.net",
    "toyark.com",
    "sideshow",
    "hottoys",
    "wallpaperalchemy.com",
)

BAD_TERMS = ("hot toys", "action figure", "toy ", "cosplay", "lego", "funko", "anime", "deku")


def download_image_for_hero(hero: dict) -> tuple[bool, str, float]:
    dest = IMAGES_DIR / f"{hero['id']}.jpg"
    query = hero["image_query"]

    try:
        with DDGS() as ddgs:
            results = list(ddgs.images(query, max_results=20))
    except Exception as exc:
        return False, f"DDGS error: {exc}", 0.0

    # Filter out irrelevant/toy results and prioritize matching hero keywords in title/url
    filtered = []
    for item in results:
        img_url = item.get("image") or ""
        title = (item.get("title") or "").lower()
        combined = f"{title} {img_url.lower()}"
        if not img_url.startswith("http"):
            continue
        if any(bad in combined for bad in BAD_DOMAINS) or any(bt in title for bt in BAD_TERMS):
            continue
        if any(kw in combined for kw in hero["keywords"]):
            filtered.append(item)

    candidates = filtered if filtered else results
    for item in candidates:
        img_url = item.get("image") or ""
        if not img_url.startswith("http"):
            continue
        if any(bad in img_url.lower() for bad in BAD_DOMAINS):
            continue

        try:
            resp = requests.get(img_url, headers=HEADERS, timeout=12, allow_redirects=True)
            if resp.status_code != 200:
                continue
            ctype = resp.headers.get("content-type", "").lower()
            if "text/html" in ctype or "application/json" in ctype:
                continue
            raw = resp.content
            if len(raw) < 25600:
                continue

            # Verify valid image and save clean JPEG > 25KB
            with Image.open(io.BytesIO(raw)) as im:
                if im.width < 400 or im.height < 250:
                    continue
                rgb = im.convert("RGB")
                out_buf = io.BytesIO()
                rgb.save(out_buf, format="JPEG", quality=93)
                jpg_bytes = out_buf.getvalue()
                if len(jpg_bytes) <= 25600:
                    # Save at max quality if slightly compressed below 25KB
                    out_buf = io.BytesIO()
                    rgb.save(out_buf, format="JPEG", quality=98)
                    jpg_bytes = out_buf.getvalue()
                if len(jpg_bytes) <= 25600:
                    continue
                dest.write_bytes(jpg_bytes)
                return True, f"DDG ({im.width}x{im.height})", round(len(jpg_bytes) / 1024, 1)
        except Exception:
            continue

    return False, "No valid >25KB image found", 0.0


def is_valid_audio(raw: bytes, ctype: str) -> bool:
    if len(raw) <= 5120:
        return False
    if "text/html" in ctype or "application/json" in ctype:
        return False
    if raw[:3] == b"ID3" or (raw[0] == 0xFF and (raw[1] & 0xE0) == 0xE0):
        return True
    if raw[:4] in (b"RIFF", b"OggS", b"fLaC"):
        return True
    return "audio" in ctype


def download_from_myinstants(hero: dict) -> tuple[bool, str, float]:
    dest = AUDIO_DIR / f"{hero['id']}.mp3"
    for query in hero["audio_queries"]:
        search_url = f"https://www.myinstants.com/en/search/?name={quote_plus(query)}"
        try:
            res = requests.get(search_url, headers=HEADERS, timeout=12)
            if res.status_code != 200:
                continue
            matches = re.findall(
                r"(?:https?://www\.myinstants\.com)?(/media/sounds/[^'\"\s)]+\.mp3)",
                res.text,
                flags=re.IGNORECASE,
            )
            seen = []
            for m in matches:
                full = m if m.startswith("http") else f"https://www.myinstants.com{m}"
                if full not in seen:
                    seen.append(full)

            # Prefer clean movie lines over earrape/meme/bass-boosted
            seen.sort(
                key=lambda u: 1
                if re.search(r"(earrape|bass[-_ ]?boost|loud|remix|meme|trap)", u, re.I)
                else 0
            )

            for mp3_url in seen[:6]:
                try:
                    ares = requests.get(
                        mp3_url,
                        headers={**HEADERS, "Referer": "https://www.myinstants.com/"},
                        timeout=12,
                    )
                    if ares.status_code != 200:
                        continue
                    ctype = ares.headers.get("content-type", "").lower()
                    if is_valid_audio(ares.content, ctype):
                        dest.write_bytes(ares.content)
                        return True, f'MyInstants ("{query}")', round(len(ares.content) / 1024, 1)
                except Exception:
                    continue
        except Exception:
            continue
    return False, "MyInstants miss", 0.0


def download_from_ytdlp(hero: dict) -> tuple[bool, str, float]:
    dest = AUDIO_DIR / f"{hero['id']}.mp3"
    temp_out = AUDIO_DIR / f"{hero['id']}_raw.%(ext)s"
    cmd = [
        sys.executable,
        "-m",
        "yt_dlp",
        f"ytsearch1:{hero['yt_query']}",
        "-x",
        "--audio-format",
        "mp3",
        "--max-filesize",
        "2M",
        "--no-playlist",
        "-o",
        str(temp_out),
    ]
    try:
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=45)
        raw_mp3 = AUDIO_DIR / f"{hero['id']}_raw.mp3"
        if proc.returncode != 0 or not raw_mp3.exists():
            return False, "yt-dlp failed", 0.0

        ffmpeg_bin = shutil.which("ffmpeg")
        if ffmpeg_bin:
            trim_cmd = [
                ffmpeg_bin,
                "-y",
                "-i",
                str(raw_mp3),
                "-t",
                "6",
                "-c",
                "copy",
                str(dest),
            ]
            subprocess.run(trim_cmd, capture_output=True, timeout=20)
            raw_mp3.unlink(missing_ok=True)
        else:
            raw_mp3.replace(dest)

        if dest.exists() and dest.stat().st_size > 5120:
            return True, "yt-dlp", round(dest.stat().st_size / 1024, 1)
    except Exception:
        pass
    return False, "yt-dlp error", 0.0


def main():
    IMAGES_DIR.mkdir(parents=True, exist_ok=True)
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)

    rows = []
    for hero in HEROES:
        hid = hero["id"]
        print(f"Fetching [{hid}]...", flush=True)
        img_ok, img_src, img_kb = download_image_for_hero(hero)
        aud_dest = AUDIO_DIR / f"{hero['id']}.mp3"
        if aud_dest.exists() and aud_dest.stat().st_size > 5120:
            aud_ok, aud_src, aud_kb = True, "Existing MP3", round(aud_dest.stat().st_size / 1024, 1)
        else:
            aud_ok, aud_src, aud_kb = download_from_myinstants(hero)
            if not aud_ok:
                aud_ok, aud_src, aud_kb = download_from_ytdlp(hero)

        rows.append(
            {
                "id": hid,
                "img_file": f"{hid}.jpg",
                "img_ok": img_ok,
                "img_kb": img_kb,
                "img_src": img_src,
                "aud_file": f"{hid}.mp3",
                "aud_ok": aud_ok,
                "aud_kb": aud_kb,
                "aud_src": aud_src,
            }
        )
        time.sleep(0.4)

    print("\n" + "=" * 96)
    print(f"{'HERO ID':<16} | {'IMAGE FILE':<20} | {'SIZE':>8} | {'AUDIO FILE':<18} | {'SIZE':>8} | SOURCE")
    print("-" * 96)
    for r in rows:
        img_str = f"{r['img_kb']:.1f} KB" if r["img_ok"] else "FAILED"
        aud_str = f"{r['aud_kb']:.1f} KB" if r["aud_ok"] else "FAILED"
        print(
            f"{r['id']:<16} | {r['img_file']:<20} | {img_str:>8} | "
            f"{r['aud_file']:<18} | {aud_str:>8} | {r['img_src']} / {r['aud_src']}"
        )
    print("=" * 96)

    img_total = sum(1 for r in rows if r["img_ok"])
    aud_total = sum(1 for r in rows if r["aud_ok"])
    print(f"Summary: {img_total}/12 images (>25KB) | {aud_total}/12 MP3 quotes (>5KB)")


if __name__ == "__main__":
    main()
