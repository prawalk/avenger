import io
import os
import re
import subprocess
import tempfile
from pathlib import Path

import imageio_ffmpeg
import requests
from ddgs import DDGS
from yt_dlp import YoutubeDL

ROOT = Path(__file__).resolve().parent.parent
ANIM_DIR = ROOT / "public" / "animations"
FFMPEG_EXE = imageio_ffmpeg.get_ffmpeg_exe()

BAD_TITLE_TOKENS = (
    "reaction",
    "tiktok",
    "meme",
    "lego",
    "cartoon",
    "animated",
    "animation",
    "8-bit",
    "minecraft",
    "roblox",
    "fortnite",
    "parody",
    "cosplay",
    "toy",
    "review",
    "breakdown",
    "explained",
    "trailer edit",
    "status",
    "shorts",
)

HERO_CLIP_QUERIES = [
    ("black-panther", "Black Panther Wakanda Forever arms cross movie scene", "Black Panther suit purple glowing gif"),
    ("iron-man", "Iron Man Mark 85 helmet nanotech suit up Endgame scene", "Iron Man Endgame suit up gif"),
    ("thor", "Thor arrives in Wakanda lightning drop Infinity War scene", "Thor Wakanda lightning gif"),
    ("captain-america", "Captain America throws shield combat slow motion MCU movie scene", "Captain America shield throw gif"),
    ("spider-man", "Spider-Man web swinging shooting webs MCU movie scene", "Spider-Man Tom Holland swinging gif"),
    ("doctor-strange", "Doctor Strange opens Sling Ring portal sparks movie scene", "Doctor Strange portal sparks gif"),
    ("scarlet-witch", "Scarlet Witch chaos magic red eyes glowing MCU scene", "Scarlet Witch Wanda chaos magic gif"),
    ("hulk", "Hulk smash roar Avengers movie scene", "Hulk Avengers smash roar gif"),
    ("black-widow", "Black Widow Natasha Romanoff fight widows bite MCU scene", "Black Widow Natasha fight gif"),
    ("ant-man", "Ant-Man shrinks runs Pym particle MCU movie scene", "Ant-Man shrinking gif"),
    ("captain-marvel", "Captain Marvel binary mode glowing fly spaceship Endgame scene", "Captain Marvel glowing binary gif"),
    ("star-lord", "Star-Lord mask helmet Guardians of the Galaxy blaster scene", "Star-Lord mask Guardians gif"),
    ("hawkeye", "Hawkeye Clint Barton trick arrows Avengers battle scene", "Hawkeye arrow Avengers gif"),
    ("shang-chi", "Shang-Chi Ten Rings glowing rings fight movie scene", "Shang-Chi Ten Rings gif"),
    ("loki", "Loki green magic dagger illusions MCU scene", "Loki Marvel green magic gif"),
    ("vision", "Vision Mind Stone yellow forehead beam Avengers movie scene", "Vision Mind Stone laser gif"),
    ("winter-soldier", "Winter Soldier Bucky Barnes knife flip metal arm Captain America scene", "Winter Soldier knife flip gif"),
    ("sam-wilson", "Falcon Sam Wilson flying wings shield MCU scene", "Falcon Captain America Sam Wilson gif"),
    ("daredevil", "Daredevil hallway fight Charlie Cox red suit scene", "Daredevil Charlie Cox hallway fight gif"),
    ("moon-knight", "Moon Knight suit up transformation Oscar Isaac scene", "Moon Knight suit transformation gif"),
    ("wolverine", "Wolverine adamantium claws extended Deadpool and Wolverine scene", "Wolverine claws Deadpool gif"),
    ("deadpool", "Deadpool katanas slo-mo fight Deadpool and Wolverine scene", "Deadpool katanas fight gif"),
]


def is_clean_title(title: str) -> bool:
    t = (title or "").lower()
    return not any(tok in t for tok in BAD_TITLE_TOKENS)


def fetch_yt_mp4(query: str, dest_mp4: Path) -> bool:
    with tempfile.TemporaryDirectory() as tmp:
        tmp_dir = Path(tmp)
        ydl_probe = {
            "quiet": True,
            "noplaylist": True,
            "skip_download": True,
        }
        try:
            with YoutubeDL(ydl_probe) as ydl:
                info = ydl.extract_info(f"ytsearch6:{query}", download=False)
            entries = info.get("entries") or []
        except Exception:
            return False

        chosen = None
        # Prefer 10s-180s real HD movie clips without reaction/meme titles
        for e in entries:
            if not e:
                continue
            dur = e.get("duration") or 0
            if dur < 6 or dur > 260:
                continue
            if not is_clean_title(e.get("title", "")):
                continue
            chosen = e
            break

        if not chosen:
            return False

        url = chosen.get("webpage_url") or chosen.get("url")
        dur = float(chosen.get("duration") or 30.0)
        # Pick clean 4.2s action segment away from opening studio title
        if dur <= 8:
            ss = 0.5
        elif dur <= 20:
            ss = max(1.0, dur * 0.25)
        else:
            ss = min(dur - 6.0, max(6.0, dur * 0.35))

        ydl_dl = {
            # Download up to 720p video stream (no audio needed)
            "format": "bestvideo[height<=720][ext=mp4]/best[height<=720][ext=mp4]/bestvideo[height<=720]/best[height<=720]",
            "outtmpl": str(tmp_dir / "raw.%(ext)s"),
            "quiet": True,
            "noplaylist": True,
            # Download only small range if supported by section, fallback full up to 720p
        }
        try:
            with YoutubeDL(ydl_dl) as ydl:
                ydl.download([url])
        except Exception:
            return False

        files = list(tmp_dir.glob("raw.*"))
        if not files:
            return False
        raw_file = files[0]

        cmd = [
            FFMPEG_EXE,
            "-y",
            "-ss",
            f"{ss:.2f}",
            "-t",
            "4.2",
            "-i",
            str(raw_file),
            "-an",
            "-vf",
            "scale='min(960,iw)':-2",
            "-c:v",
            "libx264",
            "-crf",
            "28",
            "-preset",
            "medium",
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            str(dest_mp4),
        ]
        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode == 0 and dest_mp4.exists() and 40_000 <= dest_mp4.stat().st_size <= 2_500_000:
            return True

        # Re-compress tighter if slightly over 2.5MB
        if dest_mp4.exists() and dest_mp4.stat().st_size > 2_500_000:
            tmp_re = dest_mp4.with_suffix(".re.mp4")
            subprocess.run(
                [
                    FFMPEG_EXE,
                    "-y",
                    "-i",
                    str(dest_mp4),
                    "-an",
                    "-vf",
                    "scale=720:-2",
                    "-c:v",
                    "libx264",
                    "-crf",
                    "31",
                    "-pix_fmt",
                    "yuv420p",
                    "-movflags",
                    "+faststart",
                    str(tmp_re),
                ],
                capture_output=True,
            )
            if tmp_re.exists() and tmp_re.stat().st_size > 40_000:
                tmp_re.replace(dest_mp4)
                return True
        return dest_mp4.exists() and dest_mp4.stat().st_size > 40_000


def fetch_gif_fallback(query: str, dest_gif: Path) -> bool:
    try:
        with DDGS() as ddgs:
            results = list(ddgs.images(query, max_results=12))
        for r in results:
            u = r.get("image") or ""
            if not u.lower().endswith((".gif", ".webp")):
                continue
            resp = requests.get(u, headers={"User-Agent": "Mozilla/5.0"}, timeout=10)
            if resp.status_code == 200 and len(resp.content) > 40_000:
                dest_gif.write_bytes(resp.content)
                return True
    except Exception:
        pass
    return False


def main():
    ANIM_DIR.mkdir(parents=True, exist_ok=True)
    rows = []

    print(f"Downloading & compressing 4.2s muted live-action clips for {len(HERO_CLIP_QUERIES)} heroes...\n")

    for idx, (hid, yt_q, gif_q) in enumerate(HERO_CLIP_QUERIES, 1):
        mp4_path = ANIM_DIR / f"{hid}.mp4"
        gif_path = ANIM_DIR / f"{hid}.gif"

        if mp4_path.exists() and mp4_path.stat().st_size >= 40_000:
            skb = mp4_path.stat().st_size / 1024
            rows.append((hid, mp4_path.name, "MP4 (Cached)", skb))
            print(f"[{idx:02d}/22] {hid:<16} -> CACHED MP4 ({skb:.1f} KB)", flush=True)
            continue

        print(f"[{idx:02d}/22] {hid:<16} -> Fetching YouTube live-action clip...", flush=True)
        if fetch_yt_mp4(yt_q, mp4_path):
            skb = mp4_path.stat().st_size / 1024
            rows.append((hid, mp4_path.name, "MP4 H.264", skb))
            print(f"           SAVED {mp4_path.name} ({skb:.1f} KB)", flush=True)
        elif fetch_gif_fallback(gif_q, gif_path):
            skb = gif_path.stat().st_size / 1024
            rows.append((hid, gif_path.name, "GIF FALLBACK", skb))
            print(f"           GIF FALLBACK {gif_path.name} ({skb:.1f} KB)", flush=True)
        else:
            rows.append((hid, "NONE", "STILL FALLBACK", 0.0))
            print(f"           FAILED (still fallback)", flush=True)

    total_mb = sum(r[3] for r in rows) / 1024.0
    print("\n" + "=" * 78)
    print(f"{'HERO ID':<18} | {'CLIP FILE':<24} | {'FORMAT':<15} | {'SIZE':>10}")
    print("-" * 78)
    for hid, fname, fmt, skb in rows:
        sz = f"{skb:.1f} KB" if skb > 0 else "N/A"
        print(f"{hid:<18} | {fname:<24} | {fmt:<15} | {sz:>10}")
    print("=" * 78)
    print(f"Total animations size: {total_mb:.2f} MB")


if __name__ == "__main__":
    main()
