#!/usr/bin/env python3
"""
Compiles authored standalone dilemmas and bounded thematic option pools from
scripts/data/expansions/*.json and appends them non-destructively to
scripts/data/compiled_questions.json using stable <category>-exp-XXXX IDs.

Existing starter questions (src/data/questions/*.ts) and legacy bulk pack rows
(*-wyr-*) retain their exact IDs and are used to deduplicate all new entries.
"""

from __future__ import annotations

import hashlib
import json
import re
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "scripts" / "data"
EXPANSIONS_DIR = DATA_DIR / "expansions"
CATEGORIES = ["classic", "deep", "absurd", "couples", "humor", "food", "spicy"]


def capitalize_first_alpha(text: str) -> str:
    text = text.strip()
    if not text:
        return text
    for i, ch in enumerate(text):
        if ch.isalpha():
            return text[:i] + ch.upper() + text[i + 1 :]
    return text


def clean_text_pair(en: str, ru: str) -> tuple[str, str]:
    en = re.sub(r"\s{2,}", " ", en).strip()
    ru = re.sub(r"\s{2,}", " ", ru).strip()
    return capitalize_first_alpha(en), capitalize_first_alpha(ru)


def tokenize(text: str) -> set[str]:
    return set(re.findall(r"[a-z0-9']+", text.lower()))


def jaccard_similarity(tokens_a: set[str], tokens_b: set[str]) -> float:
    if not tokens_a or not tokens_b:
        return 0.0
    return len(tokens_a & tokens_b) / len(tokens_a | tokens_b)


def deterministic_seed_votes(qid: str, pct_a: int | None = None) -> tuple[int, int]:
    digest = hashlib.sha256(qid.encode("utf-8")).digest()
    total = 1200 + (int.from_bytes(digest[:4], "big") % 1601)  # [1200..2800]
    if pct_a is None:
        # Spread splits naturally across 26%..74% for realistic majority/split/minority verdicts
        raw_pct = int.from_bytes(digest[4:6], "big") % 49  # 0..48 -> 26..74
        pct_a = 26 + raw_pct
    pct_a = max(15, min(85, pct_a))
    votes_a = max(1, round(total * pct_a / 100))
    votes_b = max(1, total - votes_a)
    return votes_a, votes_b


def load_starter_questions() -> list[dict]:
    starters: list[dict] = []
    q_dir = ROOT / "src" / "data" / "questions"
    block_re = re.compile(
        r"id:\s*'([^']+)'[\s\S]*?"
        r"optionA:\s*\{\s*en:\s*'((?:\\'|[^'])+)',\s*ru:\s*'((?:\\'|[^'])+)'[\s\S]*?"
        r"optionB:\s*\{\s*en:\s*'((?:\\'|[^'])+)',\s*ru:\s*'((?:\\'|[^'])+)'",
        re.MULTILINE,
    )
    for cat in CATEGORIES:
        path = q_dir / f"{cat}.ts"
        if not path.exists():
            continue
        content = path.read_text(encoding="utf-8")
        for qid, a_en, a_ru, b_en, b_ru in block_re.findall(content):
            starters.append(
                {
                    "id": qid,
                    "category": cat,
                    "prompt": None,
                    "optionA": {
                        "en": a_en.replace("\\'", "'"),
                        "ru": a_ru.replace("\\'", "'"),
                    },
                    "optionB": {
                        "en": b_en.replace("\\'", "'"),
                        "ru": b_ru.replace("\\'", "'"),
                    },
                }
            )
    return starters


def generate_pool_pairs(
    pool: dict,
) -> list[tuple[dict[str, str] | None, dict[str, str], dict[str, str], int | None]]:
    options: list[dict[str, str]] = pool.get("options", [])
    n = len(options)
    if n < 2:
        return []

    prompt = pool.get("prompt")
    max_per_opt = int(pool.get("maxPairsPerOption", 4))
    max_steps = max(1, max_per_opt // 2)
    max_possible_steps = n // 2
    steps = range(1, min(max_steps, max_possible_steps) + 1)
    theme_id = pool.get("themeId", "pool")

    generated: list[
        tuple[dict[str, str] | None, dict[str, str], dict[str, str], int | None]
    ] = []
    for step in steps:
        limit = n // 2 if (n % 2 == 0 and step == n // 2) else n
        for i in range(limit):
            j = (i + step) % n
            if i == j:
                continue
            digest = hashlib.sha256(f"{theme_id}:{step}:{i}:{j}".encode("utf-8")).digest()
            swap = (digest[0] & 1) == 1
            opt_a = options[j] if swap else options[i]
            opt_b = options[i] if swap else options[j]
            generated.append((prompt, opt_a, opt_b, None))
    return generated


def main() -> None:
    compiled_path = DATA_DIR / "compiled_questions.json"
    existing_compiled = json.loads(compiled_path.read_text(encoding="utf-8"))

    # Keep all legacy non-expansion questions with frozen IDs
    base_rows = [q for q in existing_compiled if "-exp-" not in q["id"]]
    starters = load_starter_questions()

    seen_en_pairs: set[tuple[str, str, str, str]] = set()
    seen_ru_pairs: set[tuple[str, str, str, str]] = set()
    # Track near-duplicate tokens only against starter + legacy base items (not intra-pool pairings)
    legacy_tokens_by_cat: dict[str, list[tuple[str, set[str]]]] = defaultdict(list)
    legacy_word_index: dict[str, dict[str, list[int]]] = defaultdict(
        lambda: defaultdict(list)
    )

    def register_pair(
        cat: str,
        prompt_en: str,
        prompt_ru: str,
        a_en: str,
        a_ru: str,
        b_en: str,
        b_ru: str,
        index_for_fuzzy: bool,
    ) -> None:
        sig_en_ab = (cat, prompt_en.lower(), a_en.lower(), b_en.lower())
        sig_en_ba = (cat, prompt_en.lower(), b_en.lower(), a_en.lower())
        sig_ru_ab = (cat, prompt_ru.lower(), a_ru.lower(), b_ru.lower())
        sig_ru_ba = (cat, prompt_ru.lower(), b_ru.lower(), a_ru.lower())
        seen_en_pairs.add(sig_en_ab)
        seen_en_pairs.add(sig_en_ba)
        seen_ru_pairs.add(sig_ru_ab)
        seen_ru_pairs.add(sig_ru_ba)

        if index_for_fuzzy:
            toks = tokenize(f"{prompt_en} {a_en} {b_en}")
            idx = len(legacy_tokens_by_cat[cat])
            legacy_tokens_by_cat[cat].append((prompt_en.lower(), toks))
            for tok in toks:
                if len(tok) >= 4:
                    legacy_word_index[cat][tok].append(idx)

    for row in starters + base_rows:
        p_en = row["prompt"]["en"].strip() if row.get("prompt") else ""
        p_ru = row["prompt"]["ru"].strip() if row.get("prompt") else ""
        register_pair(
            row["category"],
            p_en,
            p_ru,
            row["optionA"]["en"].strip(),
            row["optionA"]["ru"].strip(),
            row["optionB"]["en"].strip(),
            row["optionB"]["ru"].strip(),
            index_for_fuzzy=True,
        )

    def is_near_duplicate_of_legacy(
        cat: str, prompt_en: str, a_en: str, b_en: str
    ) -> bool:
        toks = tokenize(f"{prompt_en} {a_en} {b_en}")
        if len(toks) < 6:
            return False
        overlap_counts: Counter[int] = Counter()
        for tok in toks:
            if len(tok) >= 4:
                for idx in legacy_word_index[cat].get(tok, ()):
                    overlap_counts[idx] += 1
        p_norm = prompt_en.lower()
        for idx, hits in overlap_counts.most_common(10):
            if hits < 4:
                break
            ref_prompt, ref_toks = legacy_tokens_by_cat[cat][idx]
            if ref_prompt == p_norm and jaccard_similarity(toks, ref_toks) >= 0.80:
                return True
        return False

    expansion_rows: list[dict] = []
    added_counts: Counter[str] = Counter()
    skipped_stats: Counter[str] = Counter()

    for cat in CATEGORIES:
        exp_path = EXPANSIONS_DIR / f"{cat}.json"
        if not exp_path.exists():
            continue
        payload = json.loads(exp_path.read_text(encoding="utf-8"))

        candidates: list[
            tuple[dict[str, str] | None, dict[str, str], dict[str, str], int | None]
        ] = []
        for item in payload.get("standalone", []):
            candidates.append(
                (item.get("prompt"), item["a"], item["b"], item.get("pctA"))
            )
        for pool in payload.get("thematicPools", []):
            candidates.extend(generate_pool_pairs(pool))

        seq = 1
        for prompt_obj, opt_a_obj, opt_b_obj, pct_a in candidates:
            a_en, a_ru = clean_text_pair(opt_a_obj["en"], opt_a_obj["ru"])
            b_en, b_ru = clean_text_pair(opt_b_obj["en"], opt_b_obj["ru"])
            if prompt_obj:
                p_en, p_ru = clean_text_pair(prompt_obj["en"], prompt_obj["ru"])
                prompt_clean = {"en": p_en, "ru": p_ru}
            else:
                p_en, p_ru = "", ""
                prompt_clean = None

            if a_en.lower() == b_en.lower() or a_ru.lower() == b_ru.lower():
                skipped_stats["self_identical"] += 1
                continue

            sig_en = (cat, p_en.lower(), a_en.lower(), b_en.lower())
            sig_ru = (cat, p_ru.lower(), a_ru.lower(), b_ru.lower())
            if sig_en in seen_en_pairs or sig_ru in seen_ru_pairs:
                skipped_stats["exact_duplicate"] += 1
                continue

            if is_near_duplicate_of_legacy(cat, p_en, a_en, b_en):
                skipped_stats["near_duplicate_legacy"] += 1
                continue

            register_pair(
                cat, p_en, p_ru, a_en, a_ru, b_en, b_ru, index_for_fuzzy=False
            )

            qid = f"{cat}-exp-{seq:04d}"
            seq += 1
            seed_a, seed_b = deterministic_seed_votes(qid, pct_a)

            expansion_rows.append(
                {
                    "id": qid,
                    "category": cat,
                    "prompt": prompt_clean,
                    "optionA": {"en": a_en, "ru": a_ru},
                    "optionB": {"en": b_en, "ru": b_ru},
                    "seedVotesA": seed_a,
                    "seedVotesB": seed_b,
                }
            )
            added_counts[cat] += 1

    merged = base_rows + expansion_rows
    compiled_path.write_text(
        json.dumps(merged, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    base_counts = Counter(row["category"] for row in base_rows)
    total_counts = Counter(row["category"] for row in merged)
    print(f"Legacy compiled rows preserved: {len(base_rows)}")
    print(f"New expansion rows added:       {len(expansion_rows)}")
    print(f"Total compiled rows:            {len(merged)}")
    for cat in CATEGORIES:
        print(
            f"  {cat:8s}: base={base_counts[cat]:5d} + added={added_counts[cat]:5d} -> pack_total={total_counts[cat]:5d}"
        )
    print("Skipped candidates:", dict(skipped_stats))


if __name__ == "__main__":
    main()
