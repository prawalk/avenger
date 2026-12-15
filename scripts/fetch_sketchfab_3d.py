import re
import time
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parent.parent
HEROES_JS = ROOT / "src" / "data" / "heroesData.js"

SKETCHFAB_SEARCH = "https://api.sketchfab.com/v3/search"
SKETCHFAB_MODEL = "https://api.sketchfab.com/v3/models"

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

HERO_3D_QUERIES = [
    {
        "id": "black-panther",
        "suit": (["Black Panther", "T'Challa Black Panther"], ["panther", "tchalla", "killmonger"]),
        "weapon": (["Black Panther Mask", "Black Panther Helmet", "Black Panther Claw"], ["panther", "wakanda"]),
    },
    {
        "id": "iron-man",
        "suit": (["Iron Man Mark 85", "Iron Man Mark"], ["iron man", "iron-man", "mark"]),
        "weapon": (["Arc Reactor", "Iron Man Arc Reactor"], ["arc reactor", "reactor"]),
    },
    {
        "id": "thor",
        "suit": (["Thor Odinson", "Thor Love and Thunder", "Thor Ragnarok"], ["thor"]),
        "weapon": (["Stormbreaker", "Mjolnir"], ["stormbreaker", "mjolnir"]),
    },
    {
        "id": "captain-america",
        "suit": (["Captain America", "Steve Rogers"], ["captain america", "steve rogers"]),
        "weapon": (["Captain America Shield", "Vibranium Shield"], ["shield"]),
    },
    {
        "id": "spider-man",
        "suit": (["Iron Spider", "Spider-Man"], ["spider"]),
        "weapon": (["Web Shooter", "Spider-Man Web Shooter"], ["web shooter", "web-shooter", "webshooter"]),
    },
    {
        "id": "doctor-strange",
        "suit": (["Doctor Strange", "Dr Strange"], ["strange"]),
        "weapon": (["Eye of Agamotto", "Sling Ring"], ["agamotto", "time stone", "sling ring", "strange"]),
    },
    {
        "id": "scarlet-witch",
        "suit": (["Scarlet Witch", "Wanda Maximoff"], ["scarlet", "wanda"]),
        "weapon": (["Darkhold", "Scarlet Witch Crown"], ["darkhold", "crown", "tiara", "scarlet"]),
    },
    {
        "id": "hulk",
        "suit": (["Incredible Hulk", "Hulk Avengers"], ["hulk"]),
        "weapon": (["Nano Gauntlet", "Hulk Fist"], ["gauntlet", "hulk"]),
    },
    {
        "id": "black-widow",
        "suit": (["Black Widow", "Natasha Romanoff"], ["widow", "natasha"]),
        "weapon": (["Black Widow Baton", "Electric Baton"], ["baton", "widow"]),
    },
    {
        "id": "ant-man",
        "suit": (["Ant-Man", "Ant Man"], ["ant-man", "antman", "ant man", "scott lang"]),
        "weapon": (["Ant-Man Helmet", "Ant Man Helmet"], ["ant-man", "antman", "ant man"]),
    },
    {
        "id": "captain-marvel",
        "suit": (["Captain Marvel", "Carol Danvers"], ["captain marvel", "carol danvers"]),
        "weapon": (["Tesseract", "Kree", "Cosmic Cube"], ["tesseract", "kree", "pager", "cube"]),
    },
    {
        "id": "star-lord",
        "suit": (["Star-Lord", "Star Lord", "Peter Quill"], ["star-lord", "star lord", "starlord", "quill"]),
        "weapon": (["Quad Blaster", "Star Lord Blaster", "Star-Lord Gun"], ["blaster", "starlord", "star lord", "star-lord"]),
    },
    {
        "id": "hawkeye",
        "suit": (["Hawkeye", "Ronin Clint Barton"], ["hawkeye", "ronin", "barton"]),
        "weapon": (["Hawkeye Bow", "Compound Bow"], ["bow", "hawkeye"]),
    },
    {
        "id": "shang-chi",
        "suit": (["Shang-Chi", "Shang Chi"], ["shang"]),
        "weapon": (["Ten Rings", "10 Rings Shang-Chi"], ["ring", "shang"]),
    },
    {
        "id": "loki",
        "suit": (["Loki Laufeyson", "Loki Helmet", "Loki"], ["loki"]),
        "weapon": (["Loki Scepter", "Loki Dagger"], ["scepter", "dagger", "loki"]),
    },
    {
        "id": "vision",
        "suit": (["Vision Avengers", "Vision Marvel"], ["vision"]),
        "weapon": (["Mind Stone", "Infinity Stone Yellow"], ["mind stone", "stone", "scepter"]),
    },
    {
        "id": "winter-soldier",
        "suit": (["Winter Soldier", "Bucky Barnes"], ["winter soldier", "bucky"]),
        "weapon": (["Winter Soldier Arm", "Tactical Rifle"], ["winter soldier", "bucky", "rifle", "arm"]),
    },
    {
        "id": "sam-wilson",
        "suit": (["Sam Wilson Captain America", "Falcon Marvel"], ["sam wilson", "falcon", "captain america"]),
        "weapon": (["Falcon Wings", "Redwing", "Captain America Shield"], ["wing", "falcon", "redwing", "shield"]),
    },
    {
        "id": "daredevil",
        "suit": (["Daredevil", "Matt Murdock"], ["daredevil"]),
        "weapon": (["Daredevil Billy Club", "Daredevil Baton", "Daredevil Helmet"], ["daredevil"]),
    },
    {
        "id": "moon-knight",
        "suit": (["Moon Knight", "Marc Spector"], ["moon knight"]),
        "weapon": (["Crescent Dart", "Moon Knight Crescent", "Khonshu"], ["crescent", "moon knight", "khonshu"]),
    },
    {
        "id": "wolverine",
        "suit": (["Wolverine", "Logan Hugh Jackman"], ["wolverine", "logan"]),
        "weapon": (["Wolverine Claws", "Adamantium Claws"], ["claw", "wolverine"]),
    },
    {
        "id": "deadpool",
        "suit": (["Deadpool"], ["deadpool"]),
        "weapon": (["Deadpool Katana", "Katana Sword"], ["katana", "sword", "deadpool"]),
    },
]


def pick_best_model(queries: list[str], req_tokens: list[str], used_uids: set[str]) -> tuple[str, str]:
    for sort_mode in ("-likeCount", "-relevance"):
        for q in queries:
            try:
                resp = requests.get(
                    SKETCHFAB_SEARCH,
                    params={
                        "type": "models",
                        "q": q,
                        "sort_by": sort_mode,
                        "count": 20,
                    },
                    timeout=12,
                )
                if resp.status_code != 200:
                    continue
                results = resp.json().get("results") or []
            except Exception:
                continue

            candidates = []
            for m in results:
                uid = m.get("uid")
                name = (m.get("name") or "").strip()
                lname = name.lower()
                embed_url = m.get("embedUrl") or ""
                published_at = m.get("publishedAt")
                if not uid or not embed_url or not published_at:
                    continue
                if m.get("isPublished") is False:
                    continue
                if m.get("isPrivate") or m.get("passwordProtected") or m.get("isAgeRestricted"):
                    continue
                if any(bad in lname for bad in BAD_NAME_TOKENS):
                    continue
                if not any(tok in lname for tok in req_tokens):
                    continue
                candidates.append(m)

            # Prefer unused UID first, then higher likeCount
            candidates.sort(key=lambda x: (1 if x["uid"] in used_uids else 0, -(x.get("likeCount") or 0)))

            for m in candidates:
                uid = m["uid"]
                try:
                    dresp = requests.get(f"{SKETCHFAB_MODEL}/{uid}", timeout=10)
                    if dresp.status_code != 200:
                        continue
                    detail = dresp.json()
                    if detail.get("isPublished") is False:
                        continue
                    if detail.get("isProtected") or detail.get("isPrivate") or detail.get("isAgeRestricted"):
                        continue
                    proc = (detail.get("status") or {}).get("processing")
                    if proc and proc != "SUCCEEDED":
                        continue
                    used_uids.add(uid)
                    return uid, m.get("name", uid)
                except Exception:
                    continue

            time.sleep(0.1)

    return "", "MISSING"


def inject_uids_into_heroes_js(mapping: dict[str, tuple[str, str]]) -> None:
    content = HEROES_JS.read_text(encoding="utf-8")

    content = re.sub(
        r"\n\s*sketchfab(?:Suit|Weapon)Uid:\s*'[^']*',?",
        "",
        content,
    )

    for hero_id, (suit_uid, weapon_uid) in mapping.items():
        pattern = re.compile(
            rf"(id:\s*'{re.escape(hero_id)}'.*?\n\s*customAudioUrl:\s*'[^']*',)",
            re.S,
        )
        replacement = (
            rf"\1\n"
            rf"    sketchfabSuitUid: '{suit_uid}',\n"
            rf"    sketchfabWeaponUid: '{weapon_uid}',"
        )
        content, count = pattern.subn(replacement, content, count=1)
        if count != 1:
            raise RuntimeError(f"Failed to inject Sketchfab UIDs for {hero_id}")

    HEROES_JS.write_text(content, encoding="utf-8")


def main():
    print(f"Querying Sketchfab v3 API for accurate {len(HERO_3D_QUERIES)}x2 3D models...\n")
    mapping = {}
    used_uids = set()
    rows = []

    for idx, entry in enumerate(HERO_3D_QUERIES, 1):
        hid = entry["id"]
        sq, stoks = entry["suit"]
        wq, wtoks = entry["weapon"]
        suit_uid, suit_name = pick_best_model(sq, stoks, used_uids)
        weapon_uid, weapon_name = pick_best_model(wq, wtoks, used_uids)
        mapping[hid] = (suit_uid, weapon_uid)
        rows.append((hid, suit_uid, suit_name, weapon_uid, weapon_name))
        print(f"[{idx:02d}/22] {hid:<16} -> Suit: {suit_name[:26]} ({suit_uid}) | Weapon: {weapon_name[:26]} ({weapon_uid})", flush=True)
        time.sleep(0.1)

    inject_uids_into_heroes_js(mapping)

    print("\n" + "=" * 126)
    print(f"{'HERO ID':<16} | {'SUIT 3D MODEL (UID)':<52} | {'WEAPON 3D MODEL (UID)'}")
    print("-" * 126)
    for hid, suid, sname, wuid, wname in rows:
        s_str = f"{sname[:32]} ({suid[:8]}..)" if suid else "MISSING"
        w_str = f"{wname[:32]} ({wuid[:8]}..)" if wuid else "MISSING"
        print(f"{hid:<16} | {s_str:<52} | {w_str}")
    print("=" * 126)
    ok_suits = sum(1 for _, s, _, _, _ in rows if s)
    ok_weapons = sum(1 for _, _, _, w, _ in rows if w)
    print(f"Summary: {ok_suits}/22 3D Suits matched, {ok_weapons}/22 3D Weapons matched -> wired into heroesData.js")


if __name__ == "__main__":
    main()
