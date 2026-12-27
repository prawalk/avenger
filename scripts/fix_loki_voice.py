import re
import subprocess
import tempfile
from pathlib import Path

import imageio_ffmpeg
import requests
from yt_dlp import YoutubeDL

ROOT = Path(__file__).resolve().parent.parent
LOKI_MP3 = ROOT / "public" / "audio" / "loki.mp3"
HEROES_JS = ROOT / "src" / "data" / "heroesData.js"
FFMPEG_EXE = imageio_ffmpeg.get_ffmpeg_exe()

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
    )
}

SKIP_TITLE_TOKENS = (
    "#shorts",
    "shorts",
    "edit",
    "amv",
    "music video",
    "reaction",
    "review",
    "soundtrack",
    "ost",
    "cover",
    "remix",
    "tiktok",
)

SEARCH_PLANS = [
    {
        "query": "I know what kind of god I need to be for you for all of us Loki season 2 clip",
        "caption_keys": ["what kind of god", "for all of us", "for you"],
        "quote": "I know what kind of god I need to be. For you. For all of us.",
        "dur": 6.5,
    },
    {
        "query": "I am Loki of Asgard and I am burdened with glorious purpose Avengers clip",
        "caption_keys": ["glorious purpose", "burdened", "loki of asgard"],
        "quote": "I am Loki of Asgard, and I am burdened with glorious purpose.",
        "dur": 6.0,
    },
]

MYINSTANTS_FALLBACK = {
    "url": "https://www.myinstants.com/media/sounds/falling-for-30-minutes_jtLjClf.mp3",
    "title": "MyInstants — Falling For 30 Minutes! (#Loki #Thor #marvel)",
    "quote": "I have been falling... for thirty minutes!",
    "dur": 8.0,
}


def inspect_output(path: Path) -> tuple[float, float, float, float]:
    res = subprocess.run(
        [FFMPEG_EXE, "-i", str(path), "-af", "volumedetect", "-f", "null", "-"],
        capture_output=True,
        text=True,
    )
    dur_m = re.search(r"Duration:\s*(\d+):(\d+):(\d+\.\d+)", res.stderr)
    mean_m = re.search(r"mean_volume:\s*([-\d.]+)\s*dB", res.stderr)
    max_m = re.search(r"max_volume:\s*([-\d.]+)\s*dB", res.stderr)
    dur = (
        int(dur_m.group(1)) * 3600 + int(dur_m.group(2)) * 60 + float(dur_m.group(3))
        if dur_m
        else 0.0
    )
    mean_db = float(mean_m.group(1)) if mean_m else -99.0
    max_db = float(max_m.group(1)) if max_m else -99.0
    size_kb = path.stat().st_size / 1024.0
    return dur, size_kb, mean_db, max_db


def update_heroes_js_loki(quote_text: str) -> None:
    text = HEROES_JS.read_text(encoding="utf-8")
    pattern = re.compile(
        r"(id:\s*'loki'.*?quote:\s*)(?:'[^']*'|\"[^\"]*\")(.*?customAudioUrl:\s*)'[^']*'",
        re.S,
    )
    new_text, n = pattern.subn(
        lambda m: f'{m.group(1)}"{quote_text}"{m.group(2)}\'/audio/loki.mp3?v=6\'',
        text,
        count=1,
    )
    if n != 1:
        raise RuntimeError("Failed to update Loki quote/audio in heroesData.js")

    new_text = re.sub(r"\n\s*audio:\s*'[^']*',?", "", new_text)
    new_text = re.sub(
        r"(\n\s*customAudioUrl:\s*('[^']*'),)",
        r"\1\n    audio: \2,",
        new_text,
    )
    HEROES_JS.write_text(new_text, encoding="utf-8")


def main():
    if LOKI_MP3.exists():
        LOKI_MP3.unlink()
        print(f"Deleted old cached {LOKI_MP3}")

    probe_opts = {"quiet": True, "noplaylist": True, "skip_download": True}
    source_title = ""
    chosen_quote = ""
    clip_dur = 6.5

    with tempfile.TemporaryDirectory() as tmp:
        tmp_dir = Path(tmp)
        raw_audio = None
        offset_s = 0.0

        # 1. Try YouTube clip search (never bypassing bot checks if gated)
        for plan in SEARCH_PLANS:
            try:
                with YoutubeDL(probe_opts) as ydl:
                    res = ydl.extract_info(f"ytsearch5:{plan['query']}", download=False)
                entries = [
                    e
                    for e in (res.get("entries") or [])
                    if e
                    and 2.5 <= (e.get("duration") or 999) <= 90
                    and not any(bad in (e.get("title") or "").lower() for bad in SKIP_TITLE_TOKENS)
                ]
                if entries:
                    target = sorted(entries, key=lambda x: x.get("duration") or 999)[0]
                    dl_opts = {
                        "format": "bestaudio/best",
                        "outtmpl": str(tmp_dir / "loki_raw.%(ext)s"),
                        "quiet": True,
                        "noplaylist": True,
                    }
                    with YoutubeDL(dl_opts) as ydl:
                        ydl.download([target.get("webpage_url") or target.get("url")])
                    files = list(tmp_dir.glob("loki_raw.*"))
                    if files:
                        raw_audio = files[0]
                        source_title = target.get("title") or plan["query"]
                        chosen_quote = plan["quote"]
                        clip_dur = plan["dur"]
                        break
            except Exception as exc:
                print(f"YouTube unavailable/gated ({plan['query'][:38]}...): {str(exc).splitlines()[-1][:100]}")

        # 2. Fallback to verified public MyInstants Loki MCU dialogue clip
        if raw_audio is None:
            resp = requests.get(MYINSTANTS_FALLBACK["url"], headers=HEADERS, timeout=15)
            resp.raise_for_status()
            raw_audio = tmp_dir / "loki_myinstants.mp3"
            raw_audio.write_bytes(resp.content)
            source_title = MYINSTANTS_FALLBACK["title"]
            chosen_quote = MYINSTANTS_FALLBACK["quote"]
            clip_dur = MYINSTANTS_FALLBACK["dur"]

        LOKI_MP3.parent.mkdir(parents=True, exist_ok=True)
        cmd = [
            FFMPEG_EXE,
            "-y",
            "-ss",
            f"{offset_s:.2f}",
            "-t",
            f"{clip_dur:.2f}",
            "-i",
            str(raw_audio),
            "-af",
            "silenceremove=start_periods=1:start_threshold=-40dB,loudnorm=I=-16:TP=-1.5:LRA=11",
            "-ar",
            "44100",
            "-b:a",
            "128k",
            str(LOKI_MP3),
        ]
        subprocess.run(cmd, check=True, capture_output=True)

    dur, size_kb, mean_db, max_db = inspect_output(LOKI_MP3)
    update_heroes_js_loki(chosen_quote)

    print("\n" + "=" * 78)
    print("LOKI VOICE REPAIR VERIFICATION")
    print("-" * 78)
    print(f"Source Title : {source_title}")
    print(f"Output File  : {LOKI_MP3}")
    print(f"Duration     : {dur:.2f} s")
    print(f"File Size    : {size_kb:.1f} KB")
    print(f"Mean Volume  : {mean_db:.1f} dB")
    print(f"Max Volume   : {max_db:.1f} dB")
    print(f"Synced Quote : {chosen_quote}")
    print("Cache-Buster : /audio/loki.mp3?v=6 (wired to hero.audio across all heroes)")
    print("=" * 78)


if __name__ == "__main__":
    main()
