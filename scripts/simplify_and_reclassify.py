#!/usr/bin/env python3
"""
Simplifies all extracted 25k dilemmas into plain everyday EN/RU using reviewed
prompt, matrix, and phrase rewrite tables, fixes Russian grammar/pronoun/case
alignment, reclassifies non-18+ Food & Humor questions, appends freshly authored
Food & Humor items, deduplicates collisions, and outputs compiled_questions.json.
"""

from __future__ import annotations

import hashlib
import json
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "scripts" / "data"

FOOD_PAIR_RE = re.compile(
    r"\b("
    r"eat|eating|food|foods|cook|cooking|meal|meals|dish|dishes|dinner|breakfast|"
    r"lunch|snack|snacks|pizza|burger|burgers|sushi|taco|tacos|pasta|spaghetti|"
    r"cheese|chocolate|coffee|tea|drink|drinking|drinks|beverage|beverages|"
    r"spicy|sweet|savory|dessert|desserts|ice cream|gelato|cake|cakes|bread|"
    r"soup|fries|fruit|meat|vegan|bacon|butter|pancake|waffle|brownie|cookie|"
    r"muffin|pickle|milkshake|soda|syrup|chef|groceries|butcher|wine|cocktail|"
    r"cocktails|restaurant|restaurants|pastry|pastries|espresso|smoothie|smoothies|"
    r"juices|catering|takeout|fast-food|fast food|dairy|salty|popcorn|cocoa|"
    r"appetizer|brunch|kitchen|bake-off|baking|ramen|noodles|strawberries"
    r")\b",
    re.IGNORECASE,
)

NON_FOOD_NOISE_RE = re.compile(
    r"\b(mattress|smartphone|airplane|airplanes|movies|tv|sunglasses|jeans|"
    r"sneakers|podcast|video games|social media|gps|umbrella|air conditioning|"
    r"microwave|dishwasher|gym|tuition|tickets|hotels|cruises|renovation|internet|"
    r"roaming|laundry|driver|housekeeper|sleep|bed|pillow|pet food|vet care|grooming)\b",
    re.IGNORECASE,
)

HUMOR_STANDALONE_KEYWORDS_RE = re.compile(
    r"\b(dad jokes|memes|comedian|comedy|sitcom|laugh|laughing|silly|goofy|"
    r"embarrassing|awkward|clown|kazoo|prank|pun|roasts)\b",
    re.IGNORECASE,
)


def capitalize_first_alpha(text: str) -> str:
    text = text.strip()
    if not text:
        return text
    for i, ch in enumerate(text):
        if ch.isalpha():
            return text[:i] + ch.upper() + text[i + 1 :]
    return text


def lowercase_first_alpha(text: str) -> str:
    text = text.strip()
    if not text:
        return text
    for i, ch in enumerate(text):
        if ch.isalpha():
            return text[:i] + ch.lower() + text[i + 1 :]
    return text


def deterministic_seed_votes(qid: str, pct_a: int, pct_b: int) -> tuple[int, int]:
    digest = hashlib.sha256(qid.encode("utf-8")).digest()
    raw = int.from_bytes(digest[:4], "big")
    total = 1200 + (raw % 1601)
    votes_a = max(1, round(total * pct_a / 100))
    votes_b = max(1, total - votes_a)
    return votes_a, votes_b


def deterministic_custom_pct(qid: str) -> tuple[int, int]:
    digest = hashlib.sha256(f"pct:{qid}".encode("utf-8")).digest()
    pct_a = 28 + (int.from_bytes(digest[:2], "big") % 45)  # 28..72%
    return pct_a, 100 - pct_a


def clean_text_pair(en: str, ru: str) -> tuple[str, str]:
    en = re.sub(r"\balways always\b", "always", en, flags=re.I)
    en = re.sub(r"\balways never\b", "never", en, flags=re.I)
    en = re.sub(r"\bfluent in fluent\b", "fluent in", en, flags=re.I)
    en = re.sub(r"\s{2,}", " ", en).strip()
    ru = re.sub(r"\s{2,}", " ", ru).strip()
    return capitalize_first_alpha(en), capitalize_first_alpha(ru)


def is_food_clause(en: str) -> bool:
    if NON_FOOD_NOISE_RE.search(en):
        if re.search(r"\b(pet food|vet care|grooming)\b", en, re.I):
            return False
        # Allow if clearly food-focused despite mentioning microwave/restaurant/etc.
        food_hits = len(FOOD_PAIR_RE.findall(en))
        if food_hits < 2 and not re.search(r"\b(eat|eating|drink|drinking|food|meal|meals|coffee|tea|pizza|cheese|chocolate|restaurant)\b", en, re.I):
            return False
    return bool(FOOD_PAIR_RE.search(en))


def load_starter_pairs() -> set[tuple[str, str, str]]:
    """Loads starter EN pairs so bulk packs never duplicate starter questions."""
    pairs: set[tuple[str, str, str]] = set()
    q_dir = ROOT / "src" / "data" / "questions"
    for ts_path in sorted(q_dir.glob("*.ts")):
        if ts_path.name == "index.ts":
            continue
        cat = ts_path.stem
        content = ts_path.read_text(encoding="utf-8")
        # Extract optionA.en and optionB.en pairs when starter files exist
        blocks = re.findall(
            r"optionA:\s*\{\s*en:\s*'((?:\\'|[^'])+)'[\s\S]*?optionB:\s*\{\s*en:\s*'((?:\\'|[^'])+)'",
            content,
        )
        for a_en, b_en in blocks:
            a_clean = a_en.replace("\\'", "'").strip().lower()
            b_clean = b_en.replace("\\'", "'").strip().lower()
            pairs.add((cat, a_clean, b_clean))
            pairs.add((cat, b_clean, a_clean))
    return pairs


def main() -> None:
    parsed = json.loads((DATA_DIR / "parsed_questions.json").read_text(encoding="utf-8"))
    manifest = json.loads((DATA_DIR / "translation_manifest.json").read_text(encoding="utf-8"))
    translations = json.loads((DATA_DIR / "translations.json").read_text(encoding="utf-8"))
    prompt_rewrites = json.loads((DATA_DIR / "prompt_rewrites.json").read_text(encoding="utf-8"))
    matrix_rewrites = json.loads((DATA_DIR / "matrix_rewrites.json").read_text(encoding="utf-8"))
    p1 = json.loads((DATA_DIR / "phrase_rewrites_part1.json").read_text(encoding="utf-8"))
    p2 = json.loads((DATA_DIR / "phrase_rewrites_part2.json").read_text(encoding="utf-8"))
    custom_decks = json.loads((DATA_DIR / "new_subtopic_decks.json").read_text(encoding="utf-8"))

    phrase_rewrites: dict[str, dict[str, str]] = {**p1, **p2}
    phrases = manifest["phrases"]
    ph_by_id = {p["id"]: p for p in phrases}

    # Identify true "L but R" matrix clauses (appear >= 5 times)
    l_counts: Counter[tuple[str, str]] = Counter()
    r_counts: Counter[tuple[str, str]] = Counter()
    for ph in phrases:
        if " but " in ph["en"]:
            l_part, r_part = ph["en"].split(" but ", 1)
            l_counts[(ph["category"], l_part)] += 1
            r_counts[(ph["category"], r_part)] += 1
    true_l = {k for k, v in l_counts.items() if v >= 5}
    true_r = {k for k, v in r_counts.items() if v >= 5}

    # Build resolved text (en, ru) for every original phrase id
    resolved_phrases: dict[int, tuple[str, str]] = {}
    matrix_phrase_ids: set[int] = set()
    for ph in phrases:
        pid = ph["id"]
        pid_str = str(pid)
        cat = ph["category"]
        en = ph["en"]
        ru = translations[pid_str]

        if pid_str in phrase_rewrites:
            en = phrase_rewrites[pid_str]["en"]
            ru = phrase_rewrites[pid_str]["ru"]
        elif " but " in en:
            l_part, r_part = en.split(" but ", 1)
            if (cat, l_part) in true_l and (cat, r_part) in true_r:
                matrix_phrase_ids.add(pid)
                l_rw = matrix_rewrites["left"][cat][l_part]
                r_rw = matrix_rewrites["right"][cat][r_part]
                en = f"{l_rw['en']} but {r_rw['en']}"
                ru = f"{l_rw['ru']}, но {r_rw['ru']}"

        # Fix any lingering couples dangling EN option when RU starts with partner phrasing
        if (
            cat == "couples"
            and ph["promptId"] < 0
            and ru.startswith(("Иметь партнёра,", "Быть с партнёром,"))
            and not en.lower().startswith(("have a partner", "be with a partner"))
        ):
            en = "Have a partner who " + lowercase_first_alpha(en)

        resolved_phrases[pid] = clean_text_pair(en, ru)

    starter_pairs = load_starter_pairs()
    seen_pairs: set[tuple[str, str, str, str]] = set()
    compiled: list[dict] = []

    food_seq = 1
    humor_seq = 1
    moved_counts: Counter[tuple[str, str]] = Counter()
    skipped_collisions = 0

    for q in parsed:
        orig_cat = q["category"]
        orig_prompt_id = q["promptId"]
        a_en, a_ru = resolved_phrases[q["phraseAId"]]
        b_en, b_ru = resolved_phrases[q["phraseBId"]]

        if orig_prompt_id >= 0:
            p_meta = prompt_rewrites[str(orig_prompt_id)]
            prompt_cat = p_meta["category"]
            prompt_en = p_meta["en"]
            prompt_ru = p_meta["ru"]
        else:
            prompt_cat = orig_cat
            prompt_en = None
            prompt_ru = None

        # Decide final category:
        # - Never move spicy (18+), deep, or couples items out of their decks
        # - Move dedicated Humor/Food prompt packs (P33, P34, P37)
        # - Move non-matrix classic/absurd items where BOTH sides are genuinely food or humor
        target_cat = orig_cat
        is_matrix_item = (
            q["phraseAId"] in matrix_phrase_ids or q["phraseBId"] in matrix_phrase_ids
        )
        if orig_cat in ("classic", "absurd"):
            if prompt_cat in ("food", "humor"):
                target_cat = prompt_cat
            elif not is_matrix_item and is_food_clause(a_en) and is_food_clause(b_en):
                target_cat = "food"
            elif not is_matrix_item and (
                HUMOR_STANDALONE_KEYWORDS_RE.search(a_en)
                and HUMOR_STANDALONE_KEYWORDS_RE.search(b_en)
            ):
                target_cat = "humor"

        # Skip any accidental self-duplicates or pair collisions post-simplification
        if a_en.lower() == b_en.lower() or a_ru.lower() == b_ru.lower():
            skipped_collisions += 1
            continue

        p_sig = prompt_en or ""
        sig_ab = (target_cat, p_sig, a_en.lower(), b_en.lower())
        sig_ba = (target_cat, p_sig, b_en.lower(), a_en.lower())
        if (
            sig_ab in seen_pairs
            or sig_ba in seen_pairs
            or (target_cat, a_en.lower(), b_en.lower()) in starter_pairs
        ):
            skipped_collisions += 1
            continue

        seen_pairs.add(sig_ab)

        if target_cat == orig_cat:
            qid = q["id"]
            seed_a, seed_b = q["seedVotesA"], q["seedVotesB"]
        elif target_cat == "food":
            qid = f"food-wyr-{food_seq:04d}"
            food_seq += 1
            moved_counts[(orig_cat, "food")] += 1
            seed_a, seed_b = deterministic_seed_votes(qid, q["pctA"], q["pctB"])
        else:
            qid = f"humor-wyr-{humor_seq:04d}"
            humor_seq += 1
            moved_counts[(orig_cat, "humor")] += 1
            seed_a, seed_b = deterministic_seed_votes(qid, q["pctA"], q["pctB"])

        compiled.append(
            {
                "id": qid,
                "category": target_cat,
                "prompt": {"en": prompt_en, "ru": prompt_ru} if prompt_en else None,
                "optionA": {"en": a_en, "ru": a_ru},
                "optionB": {"en": b_en, "ru": b_ru},
                "seedVotesA": seed_a,
                "seedVotesB": seed_b,
            }
        )

    # Append newly authored plain-language Humor & Food items
    for cat in ("humor", "food"):
        for item in custom_decks[cat]:
            a_en, a_ru = clean_text_pair(item["a"]["en"], item["a"]["ru"])
            b_en, b_ru = clean_text_pair(item["b"]["en"], item["b"]["ru"])
            if a_en.lower() == b_en.lower() or a_ru.lower() == b_ru.lower():
                skipped_collisions += 1
                continue
            sig_ab = (cat, "", a_en.lower(), b_en.lower())
            sig_ba = (cat, "", b_en.lower(), a_en.lower())
            if (
                sig_ab in seen_pairs
                or sig_ba in seen_pairs
                or (cat, a_en.lower(), b_en.lower()) in starter_pairs
            ):
                skipped_collisions += 1
                continue
            seen_pairs.add(sig_ab)

            if cat == "food":
                qid = f"food-wyr-{food_seq:04d}"
                food_seq += 1
            else:
                qid = f"humor-wyr-{humor_seq:04d}"
                humor_seq += 1
            pct_a, pct_b = deterministic_custom_pct(qid)
            seed_a, seed_b = deterministic_seed_votes(qid, pct_a, pct_b)

            compiled.append(
                {
                    "id": qid,
                    "category": cat,
                    "prompt": None,
                    "optionA": {"en": a_en, "ru": a_ru},
                    "optionB": {"en": b_en, "ru": b_ru},
                    "seedVotesA": seed_a,
                    "seedVotesB": seed_b,
                }
            )

    (DATA_DIR / "compiled_questions.json").write_text(
        json.dumps(compiled, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    counts = Counter(row["category"] for row in compiled)
    print("Compiled bulk pack counts:", dict(counts))
    print("Total compiled bulk items:", len(compiled))
    print("Reclassified moves:", dict(moved_counts))
    print("Skipped collisions:", skipped_collisions)


if __name__ == "__main__":
    main()
