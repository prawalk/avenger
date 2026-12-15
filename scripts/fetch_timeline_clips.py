import io
import json
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

import requests
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
HEROES_JS = ROOT / "src" / "data" / "heroesData.js"
TIMELINE_DIR = ROOT / "public" / "images" / "timeline"

CHROME_UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/131.0.0.0 Safari/537.36"
)


def parse_timeline_tasks() -> list[dict]:
    content = HEROES_JS.read_text(encoding="utf-8")
    hero_blocks = re.split(r"(?=\n\s*id:\s*'[a-z-]+')", content)
    tasks = []
    for block in hero_blocks:
        id_m = re.search(r"id:\s*'([^']+)'", block)
        alias_m = re.search(r"alias:\s*'([^']+)'", block)
        tl_m = re.search(r"timeline:\s*\[(.*?)\],\s*\n\s*allies:", block, re.S)
        if not (id_m and alias_m and tl_m):
            continue
        hero_id = id_m.group(1)
        hero_alias = alias_m.group(1)
        entries = re.findall(
            r"\{\s*year:\s*'([^']+)',\s*film:\s*(?:'([^']+)'|\"([^\"]+)\"),\s*event:\s*(?:'([^']+)'|\"([^\"]+)\")",
            tl_m.group(1),
        )
        for idx, (year, f1, f2, e1, e2) in enumerate(entries):
            film = f1 or f2
            event = e1 or e2
            tasks.append(
                {
                    "hero_id": hero_id,
                    "hero_alias": hero_alias,
                    "idx": idx,
                    "year": year,
                    "film": film,
                    "event": event,
                }
            )
    return tasks


def fetch_single_clip(task: dict) -> dict:
    hid = task["hero_id"]
    idx = task["idx"]
    dest = TIMELINE_DIR / f"{hid}-{idx}.jpg"
    query = f"{task['hero_alias']} {task['event']} {task['film']} MCU scene HD"

    yt_id = ""
    thumb_candidates = []
    try:
        proc = subprocess.run(
            [
                sys.executable,
                "-m",
                "yt_dlp",
                f"ytsearch1:{query}",
                "--dump-json",
                "--no-download",
                "--no-warnings",
            ],
            capture_output=True,
            text=True,
            timeout=30,
        )
        if proc.returncode == 0 and proc.stdout.strip():
            first_line = proc.stdout.strip().splitlines()[0]
            data = json.loads(first_line)
            yt_id = data.get("id", "")
            if yt_id:
                thumb_candidates.extend(
                    [
                        f"https://i.ytimg.com/vi/{yt_id}/maxresdefault.jpg",
                        f"https://i.ytimg.com/vi/{yt_id}/sddefault.jpg",
                        f"https://i.ytimg.com/vi/{yt_id}/hqdefault.jpg",
                    ]
                )
            if data.get("thumbnail"):
                thumb_candidates.append(data["thumbnail"])
    except Exception:
        pass

    saved_kb = 0.0
    dims = ""
    if dest.exists() and dest.stat().st_size > 10000:
        with Image.open(dest) as im:
            saved_kb = round(dest.stat().st_size / 1024, 1)
            dims = f"{im.width}x{im.height}"
    else:
        for url in thumb_candidates:
            try:
                resp = requests.get(
                    url, headers={"User-Agent": CHROME_UA}, timeout=10
                )
                if resp.status_code != 200 or len(resp.content) < 8000:
                    continue
                with Image.open(io.BytesIO(resp.content)) as im:
                    if im.width < 400:
                        continue
                    buf = io.BytesIO()
                    im.convert("RGB").save(buf, format="JPEG", quality=92)
                    dest.write_bytes(buf.getvalue())
                    saved_kb = round(len(buf.getvalue()) / 1024, 1)
                    dims = f"{im.width}x{im.height}"
                    break
            except Exception:
                continue

    return {
        **task,
        "youtubeId": yt_id,
        "thumbnail": f"/images/timeline/{hid}-{idx}.jpg?v=1" if saved_kb > 0 else "",
        "kb": saved_kb,
        "dims": dims,
    }


def update_heroes_js(results: list[dict]):
    by_key = {(r["hero_id"], r["event"]): r for r in results}
    text = HEROES_JS.read_text(encoding="utf-8")

    # Iterate per hero block so event matching is scoped safely to its hero
    hero_splits = re.split(r"(?=\n\s*id:\s*'[a-z-]+')", text)
    updated_parts = []
    for part in hero_splits:
        id_m = re.search(r"id:\s*'([^']+)'", part)
        if not id_m:
            updated_parts.append(part)
            continue
        hid = id_m.group(1)

        def repl_entry(m):
            full = m.group(0)
            ev = m.group(1) or m.group(2)
            info = by_key.get((hid, ev))
            if not info or not info["youtubeId"]:
                return full
            # Strip any previous youtubeId / thumbnail before injecting fresh ones
            cleaned = re.sub(r",?\s*youtubeId:\s*'[^']*'", "", full)
            cleaned = re.sub(r",?\s*thumbnail:\s*'[^']*'", "", cleaned)
            cleaned = cleaned.rstrip("} ").rstrip(",")
            return (
                f"{cleaned}, youtubeId: '{info['youtubeId']}', "
                f"thumbnail: '{info['thumbnail']}' }}"
            )

        part_new = re.sub(
            r"\{\s*year:\s*'[^']+',\s*film:\s*(?:'[^']+'|\"[^\"]+\"),\s*event:\s*(?:'([^']+)'|\"([^\"]+)\"),\s*detail:\s*(?:'[^']*'|\"[^\"]*\")[^}]*\}",
            repl_entry,
            part,
        )
        updated_parts.append(part_new)

    HEROES_JS.write_text("".join(updated_parts), encoding="utf-8")


def main():
    TIMELINE_DIR.mkdir(parents=True, exist_ok=True)
    tasks = parse_timeline_tasks()
    print(f"Found {len(tasks)} MCU timeline missions across 22 heroes. Fetching clips...\n")

    results = []
    with ThreadPoolExecutor(max_workers=6) as pool:
        futures = {pool.submit(fetch_single_clip, t): t for t in tasks}
        for done_idx, fut in enumerate(as_completed(futures), 1):
            res = fut.result()
            results.append(res)
            status = f"{res['youtubeId']} ({res['dims']}, {res['kb']} KB)" if res["youtubeId"] else "MISS"
            print(f"[{done_idx:02d}/{len(tasks)}] {res['hero_id']}-{res['idx']} -> {status}", flush=True)

    results.sort(key=lambda r: (r["hero_id"], r["idx"]))
    update_heroes_js(results)

    ok_yt = sum(1 for r in results if r["youtubeId"])
    ok_img = sum(1 for r in results if r["kb"] > 0)
    print(f"\nDone! YouTube IDs: {ok_yt}/{len(results)} | Thumbnails: {ok_img}/{len(results)}")


if __name__ == "__main__":
    main()
