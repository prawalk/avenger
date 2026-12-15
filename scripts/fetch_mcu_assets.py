import io
import os
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path
from urllib.parse import quote_plus

import imageio_ffmpeg
import requests
from ddgs import DDGS
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
IMAGES_DIR = ROOT / "public" / "images" / "heroes"
AUDIO_DIR = ROOT / "public" / "audio"
FFMPEG_EXE = imageio_ffmpeg.get_ffmpeg_exe()

CHROME_UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/131.0.0.0 Safari/537.36"
)
HEADERS = {"User-Agent": CHROME_UA, "Accept-Language": "en-US,en;q=0.9"}

HEROES = [
    {
        "id": "black-panther",
        "image_query": "Black Panther vibranium suit glowing purple movie scene wallpaper",
        "keywords": ["black panther", "panther", "wakanda", "tchalla", "t'challa"],
        "yt_queries": [
            "Wakanda Forever Chadwick Boseman Black Panther Infinity War clip",
            "T'Challa Wakanda Forever scene",
        ],
    },
    {
        "id": "iron-man",
        "image_query": "Iron Man Mark 85 Endgame suit glowing arc reactor movie still",
        "keywords": ["iron man", "mark 85", "mark lxxxv", "stark", "endgame"],
        "yt_queries": [
            "And I am Iron Man Avengers Endgame snap clip",
            "Tony Stark I am Iron Man 2008 clip",
        ],
    },
    {
        "id": "thor",
        "image_query": "Thor Infinity War Stormbreaker lightning eyes movie scene",
        "keywords": ["thor", "stormbreaker", "infinity war", "odinson", "lightning"],
        "yt_queries": ["Thor Bring me Thanos Infinity War clip"],
    },
    {
        "id": "captain-america",
        "image_query": "Captain America holding Mjolnir shield Endgame movie scene",
        "keywords": ["captain america", "mjolnir", "steve rogers", "endgame", "avengers"],
        "yt_queries": ["Captain America Avengers Assemble Endgame clip"],
    },
    {
        "id": "spider-man",
        "image_query": "Spider-Man Iron Spider suit MCU movie scene HD",
        "keywords": ["spider-man", "spiderman", "iron spider", "peter parker", "marvel"],
        "yt_queries": ["Spider-Man Mr Stark I don't feel so good Infinity War clip"],
    },
    {
        "id": "doctor-strange",
        "image_query": "Doctor Strange multiple arms Infinity War movie scene HD",
        "keywords": ["doctor strange", "strange", "infinity war", "cumberbatch", "marvel"],
        "yt_queries": [
            "Dormammu I've come to bargain Doctor Strange clip",
            "Doctor Strange We're in the endgame now clip",
        ],
    },
    {
        "id": "scarlet-witch",
        "image_query": "Scarlet Witch red chaos magic glowing eyes MCU movie scene",
        "keywords": ["scarlet witch", "wanda", "maximoff", "chaos", "marvel"],
        "yt_queries": [
            "Wanda You took everything from me Avengers Endgame clip",
            "Scarlet Witch I don't even know who you are clip",
        ],
    },
    {
        "id": "hulk",
        "image_query": "Hulk Avengers MCU roaring action scene HD",
        "keywords": ["hulk", "avengers", "banner", "marvel", "ragnarok"],
        "yt_queries": ["Hulk Smash Avengers movie clip"],
    },
    {
        "id": "black-widow",
        "image_query": "Black Widow MCU suit action pose movie still",
        "keywords": ["black widow", "natasha", "romanoff", "avengers", "scarlett"],
        "yt_queries": [
            "Black Widow I'm always picking up after you boys Age of Ultron clip",
            "Natasha Romanoff I got red in my ledger Avengers clip",
        ],
    },
    {
        "id": "ant-man",
        "image_query": "Ant-Man helmet glowing suit MCU movie scene",
        "keywords": ["ant-man", "ant man", "antman", "scott lang", "marvel"],
        "yt_queries": [
            "Ant-Man Hi I'm Scott Civil War clip",
            "Scott Lang Ant-Man Back it up just back it up clip",
        ],
    },
    {
        "id": "captain-marvel",
        "image_query": "Captain Marvel binary mode glowing power MCU movie scene",
        "keywords": ["captain marvel", "carol danvers", "binary", "brie larson", "marvel"],
        "yt_queries": [
            "Captain Marvel Higher further faster baby clip",
            "Captain Marvel I have nothing to prove to you clip",
        ],
    },
    {
        "id": "star-lord",
        "image_query": "Star-Lord glowing red eyes mask Guardians of the Galaxy scene",
        "keywords": ["star-lord", "star lord", "starlord", "quill", "guardians"],
        "yt_queries": [
            "Star-Lord Dance off bro me and you Guardians of the Galaxy clip",
            "Peter Quill I'm Star-Lord man Guardians clip",
        ],
    },
    {
        "id": "hawkeye",
        "image_query": "Hawkeye Clint Barton bow arrow Avengers MCU movie scene",
        "keywords": ["hawkeye", "clint", "barton", "avengers", "ronin"],
        "yt_queries": [
            "Hawkeye none of this makes sense Age of Ultron clip",
            "Hawkeye Clint Barton Avengers movie quote clip",
        ],
    },
    {
        "id": "shang-chi",
        "image_query": "Shang-Chi Ten Rings glowing gold dragon armor MCU movie scene",
        "keywords": ["shang-chi", "shang chi", "ten rings", "marvel", "ta lo"],
        "yt_queries": [
            "Shang-Chi Ten Rings movie clip",
            "Shang-Chi fighting Wenwu movie clip",
        ],
    },
    {
        "id": "loki",
        "image_query": "Loki horned helmet green emerald magic MCU movie scene",
        "keywords": ["loki", "asgard", "tva", "glorious purpose", "marvel"],
        "yt_queries": [
            "Loki I am burdened with glorious purpose Avengers clip",
            "Loki glorious purpose season 2 finale clip",
        ],
    },
    {
        "id": "vision",
        "image_query": "Vision Avengers Mind Stone glowing forehead MCU movie scene",
        "keywords": ["vision", "avengers", "mind stone", "ultron", "wandavision"],
        "yt_queries": [
            "Vision A thing isn't beautiful because it lasts Age of Ultron clip",
            "Vision Avengers Age of Ultron quote clip",
        ],
    },
    {
        "id": "winter-soldier",
        "image_query": "Winter Soldier Bucky Barnes metal arm MCU movie scene",
        "keywords": ["winter soldier", "bucky", "barnes", "captain america", "marvel"],
        "yt_queries": [
            "Who the hell is Bucky Winter Soldier clip",
            "Bucky Barnes Winter Soldier Avengers clip",
        ],
    },
    {
        "id": "sam-wilson",
        "image_query": "Sam Wilson Captain America wings shield MCU movie scene",
        "keywords": ["sam wilson", "falcon", "captain america", "wings", "marvel"],
        "yt_queries": [
            "Cap it's Sam On your left Avengers Endgame clip",
            "Sam Wilson Captain America speech clip",
        ],
    },
    {
        "id": "daredevil",
        "image_query": "Daredevil Matt Murdock red suit MCU Netflix action scene",
        "keywords": ["daredevil", "matt murdock", "hell's kitchen", "marvel"],
        "yt_queries": [
            "Daredevil I'm not seeking penance quote clip",
            "Matt Murdock I'm a really good lawyer No Way Home clip",
        ],
    },
    {
        "id": "moon-knight",
        "image_query": "Moon Knight glowing white eyes suit crescent MCU scene",
        "keywords": ["moon knight", "marc spector", "khonshu", "marvel"],
        "yt_queries": [
            "Moon Knight summon the suit clip",
            "Moon Knight Marc Spector Khonshu clip",
        ],
    },
    {
        "id": "wolverine",
        "image_query": "Wolverine yellow suit cowl adamantium claws Deadpool and Wolverine movie scene",
        "keywords": ["wolverine", "logan", "hugh jackman", "deadpool", "claws"],
        "yt_queries": [
            "Wolverine Let's f***ing go Deadpool and Wolverine clip",
            "Logan Wolverine X-Men movie quote clip",
        ],
    },
    {
        "id": "deadpool",
        "image_query": "Deadpool Wade Wilson red suit katanas Deadpool and Wolverine movie scene",
        "keywords": ["deadpool", "wade wilson", "ryan reynolds", "wolverine", "marvel"],
        "yt_queries": [
            "Deadpool maximum effort movie clip",
            "Deadpool I'm Marvel Jesus Deadpool and Wolverine clip",
        ],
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
    if dest.exists() and dest.stat().st_size > 25600:
        return True, "Existing (>25KB)", round(dest.stat().st_size / 1024, 1)

    try:
        with DDGS() as ddgs:
            results = list(ddgs.images(hero["image_query"], max_results=20))
    except Exception as exc:
        return False, f"DDGS error: {exc}", 0.0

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

    for item in (filtered if filtered else results):
        img_url = item.get("image") or ""
        if not img_url.startswith("http") or any(bad in img_url.lower() for bad in BAD_DOMAINS):
            continue
        try:
            resp = requests.get(img_url, headers=HEADERS, timeout=12, allow_redirects=True)
            if resp.status_code != 200 or len(resp.content) < 25600:
                continue
            with Image.open(io.BytesIO(resp.content)) as im:
                if im.width < 400 or im.height < 250:
                    continue
                rgb = im.convert("RGB")
                buf = io.BytesIO()
                rgb.save(buf, format="JPEG", quality=93)
                jpg = buf.getvalue()
                if len(jpg) <= 25600:
                    continue
                dest.write_bytes(jpg)
                return True, f"DDG ({im.width}x{im.height})", round(len(jpg) / 1024, 1)
        except Exception:
            continue
    return False, "No valid >25KB image", 0.0


def download_audio_via_ytdlp(hero: dict) -> tuple[bool, str, float]:
    dest = AUDIO_DIR / f"{hero['id']}.mp3"
    if dest.exists() and dest.stat().st_size > 5120:
        return True, "Existing MP3", round(dest.stat().st_size / 1024, 1)

    for query in hero["yt_queries"]:
        raw_tmpl = AUDIO_DIR / f"{hero['id']}_raw.%(ext)s"
        raw_mp3 = AUDIO_DIR / f"{hero['id']}_raw.mp3"
        raw_mp3.unlink(missing_ok=True)

        cmd = [
            sys.executable,
            "-m",
            "yt_dlp",
            f"ytsearch5:{query}",
            "--match-filter",
            "duration >= 2 & duration <= 35",
            "--max-downloads",
            "1",
            "-x",
            "--audio-format",
            "mp3",
            "--ffmpeg-location",
            FFMPEG_EXE,
            "--no-playlist",
            "--no-warnings",
            "-o",
            str(raw_tmpl),
        ]
        try:
            subprocess.run(cmd, capture_output=True, text=True, timeout=60)
            if not raw_mp3.exists() or raw_mp3.stat().st_size < 4000:
                raw_mp3.unlink(missing_ok=True)
                continue

            # Trim cleanly to first 6.5s with smooth 0.35s fade-out using ffmpeg
            trim_cmd = [
                FFMPEG_EXE,
                "-y",
                "-i",
                str(raw_mp3),
                "-t",
                "6.5",
                "-af",
                "silenceremove=start_periods=1:start_duration=0.05:start_threshold=-45dB,afade=t=out:st=5.8:d=0.5",
                "-b:a",
                "128k",
                str(dest),
            ]
            subprocess.run(trim_cmd, capture_output=True, timeout=25)
            raw_mp3.unlink(missing_ok=True)

            if dest.exists() and dest.stat().st_size > 5120:
                return True, f'yt-dlp ("{query[:28]}...")', round(dest.stat().st_size / 1024, 1)
        except Exception:
            raw_mp3.unlink(missing_ok=True)
            continue

    return False, "yt-dlp failed", 0.0


def main():
    IMAGES_DIR.mkdir(parents=True, exist_ok=True)
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)

    rows = []
    for hero in HEROES:
        hid = hero["id"]
        print(f"Processing [{hid}]...", flush=True)
        img_ok, img_src, img_kb = download_image_for_hero(hero)
        aud_ok, aud_src, aud_kb = download_audio_via_ytdlp(hero)
        rows.append((hid, img_ok, img_kb, img_src, aud_ok, aud_kb, aud_src))
        time.sleep(0.2)

    print("\n" + "=" * 105)
    print(f"{'HERO ID':<16} | {'IMAGE':>9} | {'AUDIO':>9} | IMAGE SOURCE / AUDIO SOURCE")
    print("-" * 105)
    for hid, i_ok, i_kb, i_src, a_ok, a_kb, a_src in rows:
        print(
            f"{hid:<16} | {(f'{i_kb:.1f} KB' if i_ok else 'FAIL'):>9} | "
            f"{(f'{a_kb:.1f} KB' if a_ok else 'FAIL'):>9} | {i_src} / {a_src}"
        )
    print("=" * 105)


if __name__ == "__main__":
    main()
