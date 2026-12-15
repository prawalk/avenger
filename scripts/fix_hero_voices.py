import re
import subprocess
import tempfile
from pathlib import Path

import imageio_ffmpeg
import requests
from yt_dlp import YoutubeDL

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "public" / "audio"
HEROES_JS = ROOT / "src" / "data" / "heroesData.js"
FFMPEG_EXE = imageio_ffmpeg.get_ffmpeg_exe()

FORCE_REPLACE = {"iron-man", "loki"}

REPAIR_QUERIES = {
    "iron-man": {
        "queries": [
            "And I am Iron Man Avengers Endgame clip",
            "I am Iron Man Avengers Endgame scene clip",
        ],
        "caption_keys": ["iron man", "and i"],
        "target_dur": 5.5,
    },
    "loki": {
        "queries": [
            "I am burdened with glorious purpose Loki Avengers clip",
            "I am Loki of Asgard and I am burdened with glorious purpose",
        ],
        "caption_keys": ["glorious purpose", "burdened", "loki of asgard"],
        "target_dur": 6.0,
    },
    "black-panther": {
        "queries": [
            "Wakanda Forever Black Panther Infinity War clip",
            "Black Panther Wakanda Forever scene quote",
        ],
        "caption_keys": ["wakanda forever"],
        "target_dur": 5.5,
    },
    "thor": {
        "queries": [
            "Bring me Thanos Thor Infinity War clip",
            "Thor Bring me Thanos scene quote",
        ],
        "caption_keys": ["bring me thanos"],
        "target_dur": 5.5,
    },
    "daredevil": {
        "queries": [
            "Daredevil Charlie Cox I am Daredevil clip",
            "Matt Murdock Daredevil quote scene",
        ],
        "caption_keys": ["daredevil", "tell me"],
        "target_dur": 5.5,
    },
    "sam-wilson": {
        "queries": [
            "On your left Sam Wilson Endgame clip",
            "Sam Wilson Captain America on your left",
        ],
        "caption_keys": ["on your left"],
        "target_dur": 4.5,
    },
    "vision": {
        "queries": [
            "Vision I am Vision Age of Ultron clip",
            "Vision quote Avengers Infinity War clip",
        ],
        "caption_keys": ["vision", "doomed", "worthy"],
        "target_dur": 5.5,
    },
    "winter-soldier": {
        "queries": [
            "Bucky Barnes Who the hell is Bucky clip",
            "Winter Soldier Bucky Barnes quote clip",
        ],
        "caption_keys": ["bucky", "serum", "end of the line"],
        "target_dur": 5.5,
    },
    "doctor-strange": {
        "queries": [
            "Doctor Strange We're in the endgame now clip",
            "Dormammu I've come to bargain Doctor Strange clip",
        ],
        "caption_keys": ["endgame now", "bargain"],
        "target_dur": 5.5,
    },
    "black-widow": {
        "queries": [
            "Black Widow Natasha Romanoff Avengers clip quote",
            "Natasha Romanoff Red in my ledger clip",
        ],
        "caption_keys": ["ledger", "adore", "thank you"],
        "target_dur": 5.0,
    },
    "hawkeye": {
        "queries": [
            "Hawkeye None of this makes any sense Age of Ultron clip",
            "Clint Barton Hawkeye Avengers quote clip",
        ],
        "caption_keys": ["arrow", "none of this"],
        "target_dur": 5.5,
    },
    "moon-knight": {
        "queries": [
            "Moon Knight Random bullshit go meme clip",
            "Moon Knight Oscar Isaac Marc Spector clip",
        ],
        "caption_keys": ["khonshu", "steven", "okay"],
        "target_dur": 5.5,
    },
}


def inspect_mp3(path: Path) -> tuple[bool, float, float, float, float]:
    if not path.exists():
        return False, 0.0, 0.0, -99.0, -99.0
    size_kb = path.stat().st_size / 1024.0
    if size_kb < 10.0:
        return False, size_kb, 0.0, -99.0, -99.0
    # Verify valid MP3 sync/ID3 header
    head = path.read_bytes()[:4]
    valid_hdr = head.startswith(b"ID3") or (len(head) >= 2 and head[0] == 0xFF and (head[1] & 0xE0) == 0xE0)
    if not valid_hdr:
        return False, size_kb, 0.0, -99.0, -99.0

    res = subprocess.run(
        [FFMPEG_EXE, "-i", str(path), "-af", "volumedetect", "-f", "null", "-"],
        capture_output=True,
        text=True,
    )
    dur_m = re.search(r"Duration:\s*(\d+):(\d+):(\d+\.\d+)", res.stderr)
    mean_m = re.search(r"mean_volume:\s*([-\d.]+)\s*dB", res.stderr)
    max_m = re.search(r"max_volume:\s*([-\d.]+)\s*dB", res.stderr)
    if not dur_m:
        return False, size_kb, 0.0, -99.0, -99.0
    dur = int(dur_m.group(1)) * 3600 + int(dur_m.group(2)) * 60 + float(dur_m.group(3))
    mean_db = float(mean_m.group(1)) if mean_m else -99.0
    max_db = float(max_m.group(1)) if max_m else -99.0
    return True, size_kb, dur, mean_db, max_db


def find_caption_offset(info: dict, caption_keys: list[str]) -> float | None:
    for cap_map in (info.get("subtitles") or {}, info.get("automatic_captions") or {}):
        en_tracks = cap_map.get("en") or cap_map.get("en-US") or cap_map.get("en-orig") or []
        vtt_track = next((t for t in en_tracks if t.get("ext") == "vtt" and t.get("url")), None)
        if not vtt_track:
            continue
        try:
            vtt_text = requests.get(vtt_track["url"], timeout=8).text
        except Exception:
            continue
        blocks = re.split(r"\n\s*\n", vtt_text)
        for blk in blocks:
            ts_m = re.search(r"(\d{2}):(\d{2}):(\d{2}\.\d+)\s*-->\s*(\d{2}):(\d{2}):(\d{2}\.\d+)", blk)
            if not ts_m:
                continue
            plain = re.sub(r"<[^>]+>", "", blk).lower()
            if any(k in plain for k in caption_keys):
                start_s = int(ts_m.group(1)) * 3600 + int(ts_m.group(2)) * 60 + float(ts_m.group(3))
                return max(0.0, start_s - 0.35)
    return None


def find_active_speech_offset(raw_audio: Path, total_dur: float, target_dur: float) -> float:
    if total_dur <= target_dur + 1.0:
        return 0.0
    # Detect silence intervals so we jump straight to actual dialogue
    res = subprocess.run(
        [FFMPEG_EXE, "-i", str(raw_audio), "-af", "silencedetect=noise=-28dB:d=0.4", "-f", "null", "-"],
        capture_output=True,
        text=True,
    )
    ends = [float(x) for x in re.findall(r"silence_end:\s*([\d.]+)", res.stderr)]
    starts = [float(x) for x in re.findall(r"silence_start:\s*([\d.]+)", res.stderr)]
    if ends:
        # Pick the first speech burst near the opening or middle
        for e in ends:
            if e < max(1.0, total_dur - target_dur):
                return max(0.0, e - 0.15)
    if starts and starts[0] > 0.5:
        return 0.0
    # Center-biased window if continuous audio
    return max(0.0, min(total_dur - target_dur, 1.0))


def download_and_trim(hero_id: str, dest: Path) -> bool:
    cfg = REPAIR_QUERIES.get(hero_id)
    if not cfg:
        return False

    queries = cfg["queries"]
    cap_keys = cfg["caption_keys"]
    target_dur = cfg["target_dur"]

    with tempfile.TemporaryDirectory() as tmp:
        tmp_dir = Path(tmp)
        ydl_probe_opts = {
            "quiet": True,
            "noplaylist": True,
            "skip_download": True,
        }
        chosen_entry = None
        chosen_offset = None

        for q in queries:
            try:
                with YoutubeDL(ydl_probe_opts) as ydl:
                    search_res = ydl.extract_info(f"ytsearch5:{q}", download=False)
                entries = search_res.get("entries") or []
            except Exception:
                continue

            # Prefer short clips (3s..25s) first, then clips with matching captions
            short = [e for e in entries if e and 2.5 <= (e.get("duration") or 999) <= 22]
            medium = [e for e in entries if e and 22 < (e.get("duration") or 999) <= 120]

            for e in short + medium:
                url = e.get("webpage_url") or e.get("url")
                if not url:
                    continue
                try:
                    with YoutubeDL(ydl_probe_opts) as ydl:
                        full_info = ydl.extract_info(url, download=False)
                except Exception:
                    full_info = e

                dur = full_info.get("duration") or 0
                if dur <= 10.5 and dur >= 2.2:
                    chosen_entry = full_info
                    chosen_offset = 0.0
                    break

                off = find_caption_offset(full_info, cap_keys)
                if off is not None:
                    chosen_entry = full_info
                    chosen_offset = off
                    break

                if not chosen_entry and 2.5 <= dur <= 45:
                    chosen_entry = full_info
                    chosen_offset = None
            if chosen_entry and chosen_offset is not None:
                break

        if not chosen_entry:
            return False

        target_url = chosen_entry.get("webpage_url") or chosen_entry.get("url")
        ydl_dl_opts = {
            "format": "bestaudio/best",
            "outtmpl": str(tmp_dir / "clip.%(ext)s"),
            "quiet": True,
            "noplaylist": True,
        }
        try:
            with YoutubeDL(ydl_dl_opts) as ydl:
                ydl.download([target_url])
        except Exception:
            return False

        files = list(tmp_dir.glob("clip.*"))
        if not files:
            return False
        raw_audio = files[0]
        raw_dur = float(chosen_entry.get("duration") or 12.0)

        if raw_dur <= 10.5:
            trim_start = 0.0
            trim_dur = raw_dur
        elif chosen_offset is not None:
            trim_start = chosen_offset
            trim_dur = target_dur
        else:
            trim_start = find_active_speech_offset(raw_audio, raw_dur, target_dur)
            trim_dur = target_dur

        cmd = [
            FFMPEG_EXE,
            "-y",
            "-ss",
            f"{trim_start:.2f}",
            "-t",
            f"{trim_dur:.2f}",
            "-i",
            str(raw_audio),
            "-vn",
            "-af",
            "loudnorm=I=-14:TP=-1.5:LRA=9,afade=t=in:st=0:d=0.04",
            "-c:a",
            "libmp3lame",
            "-b:a",
            "128k",
            str(dest),
        ]
        res = subprocess.run(cmd, capture_output=True, text=True)
        return res.returncode == 0 and dest.exists()


def normalize_existing(path: Path) -> bool:
    tmp_out = path.with_suffix(".norm.mp3")
    cmd = [
        FFMPEG_EXE,
        "-y",
        "-i",
        str(path),
        "-vn",
        "-af",
        "loudnorm=I=-14:TP=-1.5:LRA=9",
        "-c:a",
        "libmp3lame",
        "-b:a",
        "128k",
        str(tmp_out),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode == 0 and tmp_out.exists() and tmp_out.stat().st_size > 10000:
        tmp_out.replace(path)
        return True
    if tmp_out.exists():
        tmp_out.unlink()
    return False


def update_heroes_js_quotes_and_cache() -> None:
    content = HEROES_JS.read_text(encoding="utf-8")

    # Update Iron Man quote to Endgame snap line
    content = re.sub(
        r"(id:\s*'iron-man'.*?quote:\s*)(?:'[^']*'|\"[^\"]*\")(,)",
        r"\1'And I... am... Iron Man.'\2",
        content,
        count=1,
        flags=re.S,
    )
    # Ensure Loki quote matches Avengers 2012 line
    content = re.sub(
        r"(id:\s*'loki'.*?quote:\s*)(?:'[^']*'|\"[^\"]*\")(,)",
        r"\1'I am Loki, of Asgard, and I am burdened with glorious purpose.'\2",
        content,
        count=1,
        flags=re.S,
    )

    # Bump all hero audio query strings to ?v=5
    content = re.sub(
        r"(customAudioUrl:\s*'/audio/[a-z0-9-]+\.mp3)\?v=\d+(')",
        r"\1?v=5\2",
        content,
    )

    HEROES_JS.write_text(content, encoding="utf-8")


def main():
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    content = HEROES_JS.read_text(encoding="utf-8")
    hero_ids = re.findall(r"^\s*id:\s*'([^']+)'", content, re.M)

    results = []
    for idx, hid in enumerate(hero_ids, 1):
        dest = AUDIO_DIR / f"{hid}.mp3"
        ok, size_kb, dur, mean_db, max_db = inspect_mp3(dest)

        needs_replace = (
            hid in FORCE_REPLACE
            or not ok
            or dur > 12.0
            or dur < 1.2
            or max_db < -20.0
        )

        action = "OK"
        if needs_replace and hid in REPAIR_QUERIES:
            print(f"[{idx:02d}/22] Fixing {hid}.mp3 (reason: {'FORCE' if hid in FORCE_REPLACE else f'dur={dur:.1f}s max={max_db:.1f}dB'})...", flush=True)
            if download_and_trim(hid, dest):
                action = "REPLACED"
            else:
                action = "WARN_KEEP"
        elif ok and mean_db < -22.0:
            if normalize_existing(dest):
                action = "NORMALIZED"

        ok2, size2, dur2, mean2, max2 = inspect_mp3(dest)
        results.append((hid, size2, dur2, mean2, max2, action))

    update_heroes_js_quotes_and_cache()

    print("\n" + "=" * 96)
    print(f"{'HERO ID':<18} | {'SIZE (KB)':>10} | {'DURATION':>9} | {'MEAN dB':>8} | {'MAX dB':>7} | STATUS")
    print("-" * 96)
    for hid, skb, d, mdb, xdb, act in results:
        print(f"{hid:<18} | {skb:7.1f} KB | {d:7.2f} s | {mdb:6.1f} dB | {xdb:5.1f} dB | {act}")
    print("=" * 96)
    print(f"Completed audit of {len(results)} hero audio files & bumped heroesData.js audio paths to ?v=5.")


if __name__ == "__main__":
    main()
