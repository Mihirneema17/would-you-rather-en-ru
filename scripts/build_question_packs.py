#!/usr/bin/env python3
"""
Compiles scripts/data/parsed_questions.json + translations.json into 5 compact
per-category JSON packs under src/data/packs/ and generates src/data/packs/meta.ts
with exact verified category counts.
"""

from __future__ import annotations

import glob
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "scripts" / "data"
PACKS_DIR = ROOT / "src" / "data" / "packs"
CATEGORIES = ["classic", "deep", "absurd", "couples", "spicy"]


def count_existing_per_category() -> dict[str, int]:
    counts: dict[str, int] = {}
    for cat in CATEGORIES:
        path = ROOT / "src" / "data" / "questions" / f"{cat}.ts"
        content = path.read_text(encoding="utf-8")
        ids = re.findall(r"id:\s*'([^']+)'", content)
        counts[cat] = len(ids)
    return counts


def main() -> None:
    PACKS_DIR.mkdir(parents=True, exist_ok=True)

    parsed = json.loads((DATA_DIR / "parsed_questions.json").read_text(encoding="utf-8"))
    manifest = json.loads((DATA_DIR / "translation_manifest.json").read_text(encoding="utf-8"))
    prompt_tr = json.loads((DATA_DIR / "prompt_translations.json").read_text(encoding="utf-8"))
    translations = json.loads((DATA_DIR / "translations.json").read_text(encoding="utf-8"))

    prompts_by_id = {p["id"]: p for p in manifest["prompts"]}
    phrases_by_id = {p["id"]: p for p in manifest["phrases"]}
    existing_counts = count_existing_per_category()

    pack_counts: dict[str, int] = {}
    total_counts: dict[str, int] = {}

    for cat in CATEGORIES:
        cat_rows = [q for q in parsed if q["category"] == cat]

        local_prompt_map: dict[int, int] = {}
        local_prompts: list[dict[str, str]] = []

        local_phrase_map: dict[int, int] = {}
        local_phrases: list[dict[str, str]] = []

        items: list[list[object]] = []

        for q in cat_rows:
            global_pid = q["promptId"]
            if global_pid >= 0:
                if global_pid not in local_prompt_map:
                    p_meta = prompts_by_id[global_pid]
                    p_ru = prompt_tr[str(global_pid)].strip()
                    assert p_ru, f"Missing prompt translation for {global_pid}"
                    local_prompt_map[global_pid] = len(local_prompts)
                    local_prompts.append({"en": p_meta["en"], "ru": p_ru})
                local_pid = local_prompt_map[global_pid]
            else:
                local_pid = -1

            def get_local_phrase(global_ph_id: int) -> int:
                if global_ph_id not in local_phrase_map:
                    ph_meta = phrases_by_id[global_ph_id]
                    ru = translations.get(str(global_ph_id), "").strip()
                    assert ru, f"Missing phrase translation for {global_ph_id} ({ph_meta['en']})"
                    local_phrase_map[global_ph_id] = len(local_phrases)
                    local_phrases.append({"en": ph_meta["en"], "ru": ru})
                return local_phrase_map[global_ph_id]

            idx_a = get_local_phrase(q["phraseAId"])
            idx_b = get_local_phrase(q["phraseBId"])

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
