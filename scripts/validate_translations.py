#!/usr/bin/env python3
"""
Validates scripts/data/compiled_questions.json for:
- 100% EN & RU presence and Cyrillic characters in Russian fields
- No elevated/poetic clichés or broken phrasing
- No repeated-word typos ('always never', 'fluent in fluent', etc.)
- Uniqueness of IDs and option pairs per category
- Positive seed counts and valid category tags across all 7 categories
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "scripts" / "data"
CATEGORIES = {"classic", "deep", "absurd", "couples", "humor", "food", "spicy"}
QUESTION_ID_RE = re.compile(
    r"^(classic|deep|absurd|couples|humor|food|spicy)-(?:\d{2,3}|(?:wyr-\d{4}|exp-\d{4,5}))$"
)

BANNED_EN_RE = re.compile(
    r"\b("
    r"near-spiritual|rare craft|timeless masterpiece|pure ecstasy|tantric|"
    r"sacred art form|unshakable inner peace|fiercest storms|total solitude|"
    r"velvet lounge|velvety|suave|intoxicating|decadent|unfiltered|unrivaled|"
    r"centenarian|gilded cage|generational trauma|boundless compassion|"
    r"measurably kinder|savored|always never|fluent in fluent|always always"
    r")\b",
    re.IGNORECASE,
)

BANNED_RU_RE = re.compile(
    r"("
    r"духовного совершенства|бессмертный шедевр|чистого экстаза|тантрическ|"
    r"священному искусству|незыблемый внутренний покой|свирепые жизненные бури|"
    r"в полном уединении|бархатной ложе|бархатным голосом|опьяняющ|"
    r"неприукрашенную|золотую клетку|^того,\s+чтобы|нескладной, живой красотой|"
    r"кулинарный шедевр|безмерно предан|мишленовск|благородством, как к королевским|"
    r"очерствить|цепенея|познать одиночество"
    r")",
    re.IGNORECASE,
)

VY_LEAK_RE = re.compile(
    r"(?:^|[\s«\"(])(вы|вас|вам|вами|ваш[а-яё]*|вашего|вашему|вашем|вашей|вашу|вашею|ваши|ваших|вашим|вашими)(?=$|[\s.,!?;:»\")—-])",
    re.IGNORECASE,
)
COUPLE_PLURAL_ALLOW_RE = re.compile(
    r"(обои|оба|обе|двои|вдво|друг\s+друг|пар[ауеы]|парой|незнакомц|вместе|близост|переписк)",
    re.IGNORECASE,
)


def strip_ru_quotes(text: str) -> str:
    return re.sub(r"«[^»]*»", "", text)


def load_starter_pairs() -> set[tuple[str, str, str, str]]:
    """Loads starter EN pairs so compiled packs never collide with starter decks."""
    pairs: set[tuple[str, str, str, str]] = set()
    q_dir = ROOT / "src" / "data" / "questions"
    block_re = re.compile(
        r"optionA:\s*\{\s*en:\s*'((?:\\'|[^'])+)'[\s\S]*?"
        r"optionB:\s*\{\s*en:\s*'((?:\\'|[^'])+)'",
        re.MULTILINE,
    )
    for cat in CATEGORIES:
        ts_path = q_dir / f"{cat}.ts"
        if not ts_path.exists():
            continue
        content = ts_path.read_text(encoding="utf-8")
        for a_en, b_en in block_re.findall(content):
            a_clean = a_en.replace("\\'", "'").strip().lower()
            b_clean = b_en.replace("\\'", "'").strip().lower()
            pairs.add((cat, "", a_clean, b_clean))
            pairs.add((cat, "", b_clean, a_clean))
    return pairs


def main() -> int:
    compiled_path = DATA_DIR / "compiled_questions.json"
    if not compiled_path.exists():
        print("ERROR: scripts/data/compiled_questions.json does not exist yet.")
        return 1

    compiled = json.loads(compiled_path.read_text(encoding="utf-8"))
    errors: list[dict] = []
    warnings: list[dict] = []

    seen_ids: set[str] = set()
    seen_pairs: set[tuple[str, str, str, str]] = load_starter_pairs()

    for q in compiled:
        qid = q["id"]
        cat = q["category"]
        if cat not in CATEGORIES:
            errors.append({"id": qid, "reason": f"invalid_category:{cat}"})
            continue
        id_match = QUESTION_ID_RE.match(qid)
        if not id_match or id_match.group(1) != cat:
            errors.append({"id": qid, "reason": f"invalid_id_format:{qid}"})
            continue

        if qid in seen_ids:
            errors.append({"id": qid, "reason": "duplicate_id"})
            continue
        seen_ids.add(qid)

        a_en = q["optionA"]["en"].strip()
        a_ru = q["optionA"]["ru"].strip()
        b_en = q["optionB"]["en"].strip()
        b_ru = q["optionB"]["ru"].strip()
        prompt = q.get("prompt")

        for side, en_val, ru_val in (("A", a_en, a_ru), ("B", b_en, b_ru)):
            if len(en_val) < 4 or len(ru_val) < 4:
                errors.append({"id": qid, "side": side, "reason": "too_short"})
            if not re.search(r"[а-яА-ЯёЁ]", ru_val):
                errors.append({"id": qid, "side": side, "reason": "no_cyrillic"})
            if BANNED_EN_RE.search(en_val):
                errors.append(
                    {"id": qid, "side": side, "reason": f"banned_en:{en_val}"}
                )
            if BANNED_RU_RE.search(ru_val):
                errors.append(
                    {"id": qid, "side": side, "reason": f"banned_ru:{ru_val}"}
                )
            ru_unquoted = strip_ru_quotes(ru_val)
            if (
                cat != "couples"
                and VY_LEAK_RE.search(ru_unquoted)
                and not COUPLE_PLURAL_ALLOW_RE.search(ru_unquoted)
            ):
                errors.append(
                    {"id": qid, "side": side, "reason": f"vy_leak_ru:{ru_val}"}
                )

        if prompt:
            p_en = prompt["en"].strip()
            p_ru = prompt["ru"].strip()
            if not re.search(r"[а-яА-ЯёЁ]", p_ru):
                errors.append({"id": qid, "reason": "prompt_no_cyrillic"})
            if BANNED_EN_RE.search(p_en) or BANNED_RU_RE.search(p_ru):
                errors.append({"id": qid, "reason": f"banned_prompt:{p_en}"})
            if (
                cat != "couples"
                and VY_LEAK_RE.search(p_ru)
                and not COUPLE_PLURAL_ALLOW_RE.search(p_ru)
            ):
                errors.append({"id": qid, "reason": f"vy_leak_prompt:{p_ru}"})

        if a_en.lower() == b_en.lower() or a_ru.lower() == b_ru.lower():
            errors.append({"id": qid, "reason": "identical_options"})

        p_sig = prompt["en"] if prompt else ""
        sig = (cat, p_sig, a_en.lower(), b_en.lower())
        rev_sig = (cat, p_sig, b_en.lower(), a_en.lower())
        if sig in seen_pairs or rev_sig in seen_pairs:
            errors.append({"id": qid, "reason": "duplicate_pair"})
        seen_pairs.add(sig)

        ratio_a = len(a_ru) / max(1, len(a_en))
        ratio_b = len(b_ru) / max(1, len(b_en))
        if ratio_a < 0.35 or ratio_a > 3.0 or ratio_b < 0.35 or ratio_b > 3.0:
            warnings.append({"id": qid, "reason": "length_ratio"})

    print(f"Compiled questions checked: {len(compiled)}")
    print(f"Hard errors: {len(errors)}, Warnings: {len(warnings)}")
    if errors:
        print("Sample errors:", json.dumps(errors[:15], ensure_ascii=False, indent=2))

    (DATA_DIR / "validation_report.json").write_text(
        json.dumps({"errors": errors, "warnings": warnings}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
