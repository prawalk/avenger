import re
import time
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parent.parent
HEROES_JS = ROOT / "src" / "data" / "heroesData.js"

SKETCHFAB_SEARCH = "https://api.sketchfab.com/v3/search"
SKETCHFAB_MODEL = "https://api.sketchfab.com/v3/models"
SKETCHFAB_OEMBED = "https://sketchfab.com/oembed"

MAX_IDEAL_FACES = 180_000
MAX_HARD_FACES = 260_000

SESSION = requests.Session()
SESSION.headers.update(
    {
        "User-Agent": (
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
            "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
        ),
        "Accept": "application/json,text/html,*/*",
    }
)

POWER_ONLY_HEROES = {"hulk", "scarlet-witch", "captain-marvel", "vision"}

GLOBAL_BAD_TOKENS = (
    "minecraft",
    "roblox",
    "lego",
    "funko",
    "chibi",
    "fortnite",
    "voxel",
    "anime",
    "steampunk",
    "rush island",
    "fractal",
    "dragonslayer",
    "modern army",
    "waikiki",
    "honolulu",
    "mass effect",
    "f1 helmet",
    "toy",
    "meme",
    "low poly cube",
)

# Strict hero-specific weapon queries & required exact match token groups
# Each rule: (hero_id, queries, must_match_all_groups_or_any_phrase, extra_bad_tokens)
HERO_AUDIT_CONFIG = [
    ("black-panther", ["Black Panther Helmet MCU", "Black Panther Mask", "Kimoyo Beads"], ["black panther", "panther mask", "panther helmet", "kimoyo"], ()),
    ("iron-man", ["Iron Man Arc Reactor", "Arc Reactor Tony Stark"], ["arc reactor"], ()),
    ("thor", ["Thor Stormbreaker MCU", "Mjolnir Thor Hammer"], ["stormbreaker", "mjolnir"], ("steampunk", "cyberpunk")),
    ("captain-america", ["Captain America Vibranium Shield", "Captain America Shield"], ["captain america", "vibranium shield"], ("minecraft",)),
    ("spider-man", ["Spider-Man Web Shooter", "Web Shooter Homecoming"], ["web shooter", "web-shooter", "webshooter"], ()),
    ("doctor-strange", ["Eye of Agamotto", "Doctor Strange Sling Ring"], ["agamotto", "sling ring"], ("trevor",)),
    ("scarlet-witch", [], [], ()),
    ("hulk", [], [], ()),
    ("black-widow", ["Black Widow Baton", "Widow's Bite"], ["baton", "widow's bite", "gauntlet"], ("animated",)),
    ("ant-man", ["Ant-Man Helmet MCU", "Ant Man Helmet"], ["helmet", "mask"], ()),
    ("captain-marvel", [], [], ()),
    ("star-lord", ["Star-Lord Quad Blaster", "Star Lord Blaster"], ["blaster", "gun", "walkman"], ()),
    ("hawkeye", ["Hawkeye Bow", "Hawkeye's Bow"], ["hawkeye"], ()),
    ("shang-chi", ["Shang-Chi Ten Rings", "Ten Rings Marvel"], ["ten rings", "ring"], ("fractal", "pentagonal")),
    ("loki", ["Loki Scepter", "Loki Dagger", "Loki Helmet"], ["scepter", "dagger", "helmet"], ("odin's",)),
    ("vision", [], [], ()),
    ("winter-soldier", ["Winter Soldier Arm", "Bucky Arm", "Vibranium Arm"], ["arm", "vibranium"], ("uniform", "barnes")),
    ("sam-wilson", ["Falcon EXO-7 Wings", "Falcon Redwing", "Sam Wilson Wings"], ["wing", "redwing"], ()),
    ("daredevil", ["Daredevil Billy Club", "Daredevil Baton", "Daredevil Helmet"], ["daredevil"], ()),
    ("moon-knight", ["Moon Knight Crescent Dart", "Moon Knight Khonshu", "Moon Knight Mask"], ["moon knight", "crescent dart"], ("dragonslayer",)),
    ("wolverine", ["Wolverine Adamantium Claws", "Wolverine Claws"], ["wolverine"], ()),
    ("deadpool", ["Deadpool Katana", "Deadpool Swords"], ["deadpool"], ()),
]


def check_oembed(uid: str) -> tuple[int, str]:
    if not uid:
        return 0, ""
    for attempt in range(3):
        try:
            resp = SESSION.get(
                SKETCHFAB_OEMBED,
                params={"url": f"https://sketchfab.com/models/{uid}"},
                timeout=18,
            )
            if resp.status_code == 200:
                data = resp.json()
                return 200, (data.get("title") or "").strip()
            if resp.status_code in (404, 403, 401):
                return resp.status_code, ""
            if resp.status_code in (502, 503, 504, 429):
                time.sleep(1.5 * (attempt + 1))
                continue
            return resp.status_code, ""
        except Exception:
            time.sleep(1.2 * (attempt + 1))
    return 0, ""


def inspect_model_meta(uid: str) -> dict | None:
    if not uid:
        return None
    for attempt in range(2):
        try:
            resp = SESSION.get(f"{SKETCHFAB_MODEL}/{uid}", timeout=16)
            if resp.status_code in (502, 503, 504, 429):
                time.sleep(1.2)
                continue
            if resp.status_code != 200:
                return None
            d = resp.json()
            if d.get("isPublished") is False:
                return None
            if d.get("isProtected") or d.get("isPrivate") or d.get("isAgeRestricted"):
                return None
            proc = (d.get("status") or {}).get("processing")
            if proc and proc != "SUCCEEDED":
                return None
            faces = d.get("faceCount") or 999_999
            if faces > MAX_HARD_FACES:
                return None
            oembed_code, oembed_title = check_oembed(uid)
            if oembed_code != 200:
                return None
            return {
                "uid": uid,
                "name": (d.get("name") or oembed_title or uid).strip(),
                "faceCount": faces,
                "likeCount": d.get("likeCount") or 0,
                "http": oembed_code,
            }
        except Exception:
            time.sleep(1.0)
    return None


def find_strict_weapon_models(
    hid: str,
    queries: list[str],
    req_phrases: list[str],
    extra_bad: tuple[str, ...],
    used_primary: set[str],
) -> tuple[dict | None, dict | None]:
    if hid in POWER_ONLY_HEROES or not queries:
        return None, None

    verified: list[dict] = []
    seen_uids: set[str] = set()
    all_bad = GLOBAL_BAD_TOKENS + extra_bad

    for q in queries:
        if len(verified) >= 2 and verified[0]["faceCount"] <= MAX_IDEAL_FACES:
            break
        try:
            resp = SESSION.get(
                SKETCHFAB_SEARCH,
                params={
                    "type": "models",
                    "q": q,
                    "sort_by": "-likeCount",
                    "count": 12,
                },
                timeout=16,
            )
            if resp.status_code != 200:
                continue
            results = resp.json().get("results") or []
        except Exception:
            continue

        raw_pool = []
        for m in results:
            uid = m.get("uid")
            if not uid or uid in seen_uids:
                continue
            name = (m.get("name") or "").strip()
            lname = name.lower()
            if m.get("isPublished") is False:
                continue
            if m.get("isPrivate") or m.get("passwordProtected") or m.get("isAgeRestricted"):
                continue
            if not m.get("embedUrl"):
                continue
            if any(bad in lname for bad in all_bad):
                continue
            if not any(tok in lname for tok in req_phrases):
                continue
            faces = m.get("faceCount") or 0
            if faces > MAX_HARD_FACES:
                continue
            raw_pool.append(m)

        raw_pool.sort(
            key=lambda m: (
                1 if (m.get("faceCount") or 0) > MAX_IDEAL_FACES else 0,
                1 if m["uid"] in used_primary else 0,
                (m.get("faceCount") or 50_000) / 5000.0 - min(25, (m.get("likeCount") or 0) / 8.0),
            )
        )

        for m in raw_pool:
            uid = m["uid"]
            seen_uids.add(uid)
            meta = inspect_model_meta(uid)
            if not meta:
                continue
            verified.append(meta)
            if len(verified) >= 3:
                break
        time.sleep(0.08)

    if not verified:
        return None, None

    verified.sort(
        key=lambda x: (
            1 if x["faceCount"] > MAX_IDEAL_FACES else 0,
            1 if x["uid"] in used_primary else 0,
            x["faceCount"],
        )
    )
    primary = verified[0]
    used_primary.add(primary["uid"])
    fallback = next((v for v in verified[1:] if v["uid"] != primary["uid"]), None)
    return primary, fallback


def inject_audited_uids(weapon_map: dict[str, tuple[str | None, str | None]]) -> None:
    content = HEROES_JS.read_text(encoding="utf-8")

    # Strip old Weapon UID fields while preserving sketchfabSuitUid
    content = re.sub(
        r"\n\s*sketchfab(?:Weapon|WeaponFallback)Uid:\s*(?:'[^']*'|null),?",
        "",
        content,
    )

    for hero_id, (primary_uid, fallback_uid) in weapon_map.items():
        p_val = f"'{primary_uid}'" if primary_uid else "null"
        f_val = f"'{fallback_uid}'" if fallback_uid else "null"
        pattern = re.compile(
            rf"(id:\s*'{re.escape(hero_id)}'.*?\n\s*sketchfabSuitUid:\s*'[^']*',)",
            re.S,
        )
        replacement = (
            rf"\1\n"
            rf"    sketchfabWeaponUid: {p_val},\n"
            rf"    sketchfabWeaponFallbackUid: {f_val},"
        )
        content, count = pattern.subn(replacement, content, count=1)
        if count != 1:
            raise RuntimeError(f"Failed to inject audited UIDs for {hero_id}")

    HEROES_JS.write_text(content, encoding="utf-8")


def main():
    weapon_map: dict[str, tuple[str | None, str | None]] = {}
    used_primary: set[str] = set()
    rows = []

    print(f"Auditing Sketchfab 3D Weapon models across all {len(HERO_AUDIT_CONFIG)} heroes...\n")

    for idx, (hid, queries, req_phrases, extra_bad) in enumerate(HERO_AUDIT_CONFIG, 1):
        primary, fallback = find_strict_weapon_models(hid, queries, req_phrases, extra_bad, used_primary)
        p_uid = primary["uid"] if primary else None
        f_uid = fallback["uid"] if fallback else None
        weapon_map[hid] = (p_uid, f_uid)
        status = "KEPT" if p_uid else "REMOVED (null)"
        title = primary["name"] if primary else "—"
        rows.append((hid, title, p_uid or "null", f_uid or "null", status))
        print(f"[{idx:02d}/22] {hid:<16} | {status:<15} | {title[:36]}", flush=True)

    inject_audited_uids(weapon_map)

    print("\n" + "=" * 142)
    print(f"{'HERO ID':<16} | {'WEAPON MODEL TITLE':<36} | {'UID':<34} | {'FALLBACK UID':<34} | {'STATUS'}")
    print("-" * 142)
    for hid, title, uid_s, fuid_s, status in rows:
        print(f"{hid:<16} | {title[:36]:<36} | {uid_s:<34} | {fuid_s:<34} | {status}")
    print("=" * 142)
    kept = sum(1 for r in rows if r[4] == "KEPT")
    removed = len(rows) - kept
    print(f"Audit complete: {kept} KEPT, {removed} REMOVED (null) -> updated heroesData.js")


if __name__ == "__main__":
    main()
