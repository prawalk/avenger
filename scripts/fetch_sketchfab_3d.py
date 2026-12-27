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
MAX_HARD_FACES = 350_000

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

BAD_NAME_TOKENS = (
    "minecraft",
    "roblox",
    "lego",
    "funko",
    "chibi",
    "fortnite",
    "voxel",
    "waikiki",
    "honolulu",
    "mass effect",
    "f1 helmet",
)

HERO_WEAPON_QUERIES = [
    ("black-panther", ["Black Panther Mask", "Black Panther Helmet", "Black Panther Claw"], ["panther", "wakanda"]),
    ("iron-man", ["Arc Reactor", "Iron Man Arc Reactor", "Iron Man Gauntlet"], ["arc reactor", "reactor", "iron man"]),
    ("thor", ["Stormbreaker", "Mjolnir"], ["stormbreaker", "mjolnir"]),
    ("captain-america", ["Captain America Shield", "Vibranium Shield"], ["shield"]),
    ("spider-man", ["Web Shooter", "Spider-Man Web Shooter", "Iron Spider"], ["web shooter", "web-shooter", "webshooter", "spider"]),
    ("doctor-strange", ["Eye of Agamotto", "Sling Ring", "Time Stone"], ["agamotto", "time stone", "sling ring", "strange"]),
    ("scarlet-witch", ["Darkhold", "Scarlet Witch Crown", "Wanda"], ["darkhold", "crown", "tiara", "scarlet", "wanda"]),
    ("hulk", ["Nano Gauntlet", "Hulk Fist", "Gamma"], ["gauntlet", "hulk"]),
    ("black-widow", ["Black Widow Baton", "Electric Baton", "Black Widow"], ["baton", "widow"]),
    ("ant-man", ["Ant-Man Helmet", "Ant Man Helmet", "Pym"], ["ant-man", "antman", "ant man", "pym"]),
    ("captain-marvel", ["Tesseract", "Kree", "Cosmic Cube"], ["tesseract", "kree", "pager", "cube", "marvel"]),
    ("star-lord", ["Quad Blaster", "Star Lord Blaster", "Star-Lord Gun", "Walkman"], ["blaster", "starlord", "star lord", "star-lord", "walkman"]),
    ("hawkeye", ["Hawkeye Bow", "Compound Bow", "Ronin Katana"], ["bow", "hawkeye", "katana"]),
    ("shang-chi", ["Ten Rings", "10 Rings Shang-Chi", "Shang-Chi"], ["ring", "shang"]),
    ("loki", ["Loki Scepter", "Loki Dagger", "Loki Helmet"], ["scepter", "dagger", "loki"]),
    ("vision", ["Mind Stone", "Infinity Stone Yellow", "Vision Marvel"], ["mind stone", "stone", "scepter", "vision"]),
    ("winter-soldier", ["Winter Soldier Arm", "Tactical Rifle", "Bucky Barnes"], ["winter soldier", "bucky", "rifle", "arm"]),
    ("sam-wilson", ["Falcon Wings", "Redwing", "Captain America Shield"], ["wing", "falcon", "redwing", "shield"]),
    ("daredevil", ["Daredevil Billy Club", "Daredevil Baton", "Daredevil Helmet"], ["daredevil"]),
    ("moon-knight", ["Crescent Dart", "Moon Knight Crescent", "Khonshu"], ["crescent", "moon knight", "khonshu"]),
    ("wolverine", ["Wolverine Claws", "Adamantium Claws"], ["claw", "wolverine"]),
    ("deadpool", ["Deadpool Katana", "Katana Sword", "Desert Eagle"], ["katana", "sword", "deadpool"]),
]


def parse_existing_uids() -> dict[str, tuple[str, str]]:
    text = HEROES_JS.read_text(encoding="utf-8")
    blocks = re.findall(
        r"id:\s*'([^']+)'.*?sketchfabSuitUid:\s*'([^']*)'.*?sketchfabWeaponUid:\s*'([^']*)'",
        text,
        re.S,
    )
    return {hid: (suid, wuid) for hid, suid, wuid in blocks}


def check_oembed(uid: str) -> tuple[int, str]:
    if not uid:
        return 0, ""
    for attempt in range(3):
        try:
            resp = SESSION.get(
                SKETCHFAB_OEMBED,
                params={"url": f"https://sketchfab.com/models/{uid}"},
                timeout=20,
            )
            if resp.status_code == 200:
                data = resp.json()
                return 200, (data.get("title") or "").strip()
            if resp.status_code in (502, 503, 504, 429):
                time.sleep(1.5 * (attempt + 1))
                continue
            return resp.status_code, ""
        except Exception:
            time.sleep(1.5 * (attempt + 1))
    return 0, ""


def inspect_model_meta(uid: str) -> dict | None:
    if not uid:
        return None
    for attempt in range(2):
        try:
            resp = SESSION.get(f"{SKETCHFAB_MODEL}/{uid}", timeout=18)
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
            oembed_code, oembed_title = check_oembed(uid)
            if oembed_code != 200:
                return None
            return {
                "uid": uid,
                "name": (d.get("name") or oembed_title or uid).strip(),
                "faceCount": d.get("faceCount") or 999_999,
                "vertexCount": d.get("vertexCount") or 999_999,
                "likeCount": d.get("likeCount") or 0,
                "http": oembed_code,
            }
        except Exception:
            time.sleep(1.0)
    return None


def find_weapon_candidates(
    queries: list[str],
    req_tokens: list[str],
    existing_wuid: str,
    used_primary: set[str],
) -> tuple[dict, dict]:
    verified: list[dict] = []
    seen_uids: set[str] = set()

    # Step 1: Test existing sketchfabWeaponUid via oEmbed + metadata
    if existing_wuid:
        meta = inspect_model_meta(existing_wuid)
        if meta and meta["faceCount"] <= MAX_HARD_FACES:
            verified.append(meta)
            seen_uids.add(existing_wuid)

    # Step 2: Query Sketchfab Search API (count=10, -likeCount) for lighter models + backup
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
                    "count": 10,
                },
                timeout=18,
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
            if any(bad in lname for bad in BAD_NAME_TOKENS):
                continue
            if not any(tok in lname for tok in req_tokens):
                continue
            faces = m.get("faceCount") or 0
            if faces > MAX_HARD_FACES:
                continue
            raw_pool.append(m)

        raw_pool.sort(
            key=lambda m: (
                1 if (m.get("faceCount") or 0) > MAX_IDEAL_FACES else 0,
                1 if m["uid"] in used_primary else 0,
                (m.get("faceCount") or 50_000) / 5000.0 - min(20, (m.get("likeCount") or 0) / 10.0),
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
        time.sleep(0.1)

    if not verified:
        raise RuntimeError(f"No verified HTTP 200 weapon models found for queries: {queries}")

    verified.sort(
        key=lambda x: (
            1 if x["faceCount"] > MAX_IDEAL_FACES else 0,
            1 if x["uid"] in used_primary else 0,
            x["faceCount"],
        )
    )
    primary = verified[0]
    used_primary.add(primary["uid"])

    fallback = next((v for v in verified[1:] if v["uid"] != primary["uid"]), primary)
    return primary, fallback


def inject_weapon_uids(existing_suits: dict[str, str], weapon_map: dict[str, tuple[str, str]]) -> None:
    content = HEROES_JS.read_text(encoding="utf-8")

    content = re.sub(
        r"\n\s*sketchfab(?:Suit|Weapon|WeaponFallback)Uid:\s*'[^']*',?",
        "",
        content,
    )

    for hero_id, (primary_uid, fallback_uid) in weapon_map.items():
        suit_uid = existing_suits.get(hero_id, "")
        pattern = re.compile(
            rf"(id:\s*'{re.escape(hero_id)}'.*?\n\s*customAudioUrl:\s*'[^']*',)",
            re.S,
        )
        replacement = (
            rf"\1\n"
            rf"    sketchfabSuitUid: '{suit_uid}',\n"
            rf"    sketchfabWeaponUid: '{primary_uid}',\n"
            rf"    sketchfabWeaponFallbackUid: '{fallback_uid}',"
        )
        content, count = pattern.subn(replacement, content, count=1)
        if count != 1:
            raise RuntimeError(f"Failed to inject UIDs for {hero_id}")

    HEROES_JS.write_text(content, encoding="utf-8")


def main():
    existing = parse_existing_uids()
    existing_suits = {hid: suid for hid, (suid, _) in existing.items()}
    weapon_map = {}
    used_primary: set[str] = set()
    rows = []

    print(f"Verifying Sketchfab oEmbed HTTP 200 & optimizing weapon models for {len(HERO_WEAPON_QUERIES)} heroes...\n")

    for idx, (hid, queries, req_tokens) in enumerate(HERO_WEAPON_QUERIES, 1):
        _, current_wuid = existing.get(hid, ("", ""))
        primary, fallback = find_weapon_candidates(queries, req_tokens, current_wuid, used_primary)
        weapon_map[hid] = (primary["uid"], fallback["uid"])
        rows.append((hid, primary, fallback))
        print(
            f"[{idx:02d}/22] {hid:<16} | {primary['name'][:28]:<28} | faces:{primary['faceCount']:>7} | "
            f"HTTP {primary['http']}/{fallback['http']}",
            flush=True,
        )

    inject_weapon_uids(existing_suits, weapon_map)

    print("\n" + "=" * 132)
    print(f"{'HERO ID':<16} | {'WEAPON MODEL NAME':<34} | {'PRIMARY UID':<34} | {'FALLBACK UID':<34} | {'HTTP'}")
    print("-" * 132)
    for hid, primary, fallback in rows:
        print(
            f"{hid:<16} | {primary['name'][:34]:<34} | {primary['uid']:<34} | {fallback['uid']:<34} | "
            f"{primary['http']}/{fallback['http']}"
        )
    print("=" * 132)
    print(f"Verified {len(rows)}/22 primary & fallback weapon UIDs (all oEmbed HTTP 200) -> updated heroesData.js")


if __name__ == "__main__":
    main()
