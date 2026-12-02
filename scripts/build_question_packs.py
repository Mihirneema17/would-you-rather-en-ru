#!/usr/bin/env python3
"""
Compiles scripts/data/compiled_questions.json into 7 compact per-category JSON
packs under src/data/packs/ and generates src/data/packs/meta.ts with exact
verified counts across starter decks + imported packs.
"""

from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "scripts" / "data"
PACKS_DIR = ROOT / "src" / "data" / "packs"
CATEGORIES = ["classic", "deep", "absurd", "couples", "humor", "food", "spicy"]


def count_existing_per_category() -> dict[str, int]:
    counts: dict[str, int] = {}
    for cat in CATEGORIES:
        path = ROOT / "src" / "data" / "questions" / f"{cat}.ts"
        if not path.exists():
            counts[cat] = 0
            continue
        content = path.read_text(encoding="utf-8")
        ids = re.findall(r"id:\s*'([^']+)'", content)
        counts[cat] = len(ids)
    return counts


def main() -> None:
    PACKS_DIR.mkdir(parents=True, exist_ok=True)

    compiled = json.loads(
        (DATA_DIR / "compiled_questions.json").read_text(encoding="utf-8")
    )
    existing_counts = count_existing_per_category()

    pack_counts: dict[str, int] = {}
    total_counts: dict[str, int] = {}

    for cat in CATEGORIES:
        cat_rows = [q for q in compiled if q["category"] == cat]

        local_prompt_map: dict[tuple[str, str], int] = {}
        local_prompts: list[dict[str, str]] = []

        local_phrase_map: dict[tuple[str, str], int] = {}
        local_phrases: list[dict[str, str]] = []

        items: list[list[object]] = []

        for q in cat_rows:
            prompt_obj = q.get("prompt")
            if prompt_obj is not None:
                pkey = (prompt_obj["en"], prompt_obj["ru"])
                if pkey not in local_prompt_map:
                    local_prompt_map[pkey] = len(local_prompts)
                    local_prompts.append(
                        {"en": prompt_obj["en"], "ru": prompt_obj["ru"]}
                    )
                local_pid = local_prompt_map[pkey]
            else:
                local_pid = -1

            def get_local_phrase(obj: dict[str, str]) -> int:
                ph_key = (obj["en"], obj["ru"])
                if ph_key not in local_phrase_map:
                    local_phrase_map[ph_key] = len(local_phrases)
                    local_phrases.append({"en": obj["en"], "ru": obj["ru"]})
                return local_phrase_map[ph_key]

            idx_a = get_local_phrase(q["optionA"])
            idx_b = get_local_phrase(q["optionB"])

            items.append(
                [
                    q["id"],
                    idx_a,
                    idx_b,
                    q["seedVotesA"],
                    q["seedVotesB"],
                    local_pid,
                ]
            )

        pack_obj = {
            "prompts": local_prompts,
            "phrases": local_phrases,
            "items": items,
        }
        out_file = PACKS_DIR / f"{cat}.json"
        raw = json.dumps(pack_obj, ensure_ascii=False, separators=(",", ":"))
        out_file.write_text(raw, encoding="utf-8")

        pack_counts[cat] = len(items)
        total_counts[cat] = existing_counts[cat] + len(items)
        print(
            f"Built {out_file.name}: {len(items)} items, "
            f"{len(local_prompts)} prompts, {len(local_phrases)} phrases, "
            f"{len(raw.encode('utf-8')) / 1024:.1f} KB"
        )

    meta_ts = (
        "import type { CategoryId } from '../../types/game';\n\n"
        "export const PACK_IMPORTED_COUNTS: Record<CategoryId, number> = "
        + json.dumps(pack_counts, indent=2)
        + ";\n\n"
        "export const CATEGORY_TOTAL_COUNTS: Record<CategoryId, number> = "
        + json.dumps(total_counts, indent=2)
        + ";\n"
    )
    (PACKS_DIR / "meta.ts").write_text(meta_ts, encoding="utf-8")
    print(f"Total across all categories: {sum(total_counts.values())} questions")


if __name__ == "__main__":
    main()
