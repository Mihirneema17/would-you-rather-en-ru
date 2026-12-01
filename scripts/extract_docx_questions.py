#!/usr/bin/env python3
"""
Extracts all 25,000 Would You Rather dilemmas from Would_You_Rather_25000_Ultimate_Edition.docx,
deduplicates against existing questions in src/data/questions/*.ts, extracts verified
shared template stems into question prompts, completes standalone elliptical Option B clauses,
and outputs scripts/data/parsed_questions.json + scripts/data/translation_manifest.json.
"""

from __future__ import annotations

import glob
import hashlib
import json
import re
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCX_PATH = ROOT / "Would_You_Rather_25000_Ultimate_Edition.docx"
OUT_DIR = ROOT / "scripts" / "data"

QUESTION_RE = re.compile(
    r"^#(\d{4,5})\s*Would you rather\s+(.+?)\?\s*\[A:\s*(\d+)%\s*\|\s*B:\s*(\d+)%\]$",
    re.IGNORECASE,
)

CAT_MAP = {
    "SPICY": "spicy",
    "COUPLES": "couples",
    "CLASSIC": "classic",
    "DEEP": "deep",
    "ABSURD": "absurd",
}

# Explicit cleanups for standalone #01-#40 items whose Option B omits Option A's leading verb/prefix
STANDALONE_B_FIXES: dict[tuple[str, int], str] = {
    ("spicy", 1): "have pretty good sex every single day",
    ("spicy", 4): "have a passionate hookup on a secluded moonlit beach",
    ("spicy", 8): "accidentally send a spicy nude to your parents' group chat",
    ("spicy", 9): "hook up with a close friend you see every week",
    ("spicy", 13): "use feathers and silk blindfolds in bed",
    ("spicy", 14): "have a week-long erotic retreat with your current partner",
    ("spicy", 15): "be surprised with a steamy shower session",
    ("spicy", 21): "have a wild weekend at an adults-only clothing-optional resort",
    ("spicy", 27): "have a soulmate bond with average sex",
    ("spicy", 30): "have spontaneous sex on the kitchen counter while dinner is cooking",
    ("spicy", 33): "have a partner who is quietly intense with heavy breathing",
    ("spicy", 34): "engage in slow teasing with soft biting and scratching",
    ("spicy", 35): "be caught skinny-dipping by a passing boat",
    ("spicy", 36): "try a sensual shower with body paint",
    ("spicy", 37): "spend $2,000 on a single night in a fantasy-themed suite",
    ("spicy", 39): "have a ceiling mirror directly above your bed",
    ("couples", 7): "have a partner who consistently does small daily favors",
    ("couples", 11): "spend every holiday exclusively with your partner's family",
    ("couples", 17): "live in a quiet farmhouse with five acres of land",
    ("couples", 19): "share the exact same sense of humor",
    ("couples", 21): "have your partner be gently diplomatic to protect your feelings",
    ("couples", 22): "celebrate every anniversary by visiting a brand-new city every year",
    ("couples", 29): "spend Sunday morning exploring a bustling local farmers market",
    ("couples", 31): "have a partner who sings off-key serenades in the kitchen",
    ("couples", 39): "receive a surprise handwritten note tucked into your bag",
    ("classic", 2): "travel 100 years into the future",
    ("classic", 8): "have a pause button for your life",
    ("classic", 9): "be the smartest person in every room",
    ("classic", 15): "have unlimited free five-star meals for life",
    ("classic", 16): "be completely anonymous and secretly a billionaire",
    ("classic", 19): "spend a year living in a snowy mountain chalet",
    ("classic", 35): "eat only sweet food for the rest of your life",
    ("classic", 36): "have a personal driver and housekeeper for life",
    ("classic", 38): "live in a sleek glass villa overlooking the ocean",
    ("deep", 2): "live a long, deeply peaceful life remembered only by your loved ones",
    ("deep", 8): "be admired globally by millions who only know your image",
    ("deep", 17): "have a life of steady calm with no highs or lows",
    ("deep", 18): "be remembered for your boundless compassion",
    ("deep", 23): "live in a chaotic, unpredictable world with total freedom",
    ("deep", 27): "have unlimited money with very little free time",
    ("deep", 31): "be the person who inspires millions through a beloved song",
    ("deep", 38): "have the patience to rebuild what is broken",
    ("absurd", 2): "have legs as short as your fingers",
    ("absurd", 4): "have a dramatic soap-opera zoom-in sound every time you blink",
    ("absurd", 8): "have teeth made of soft marshmallow",
    ("absurd", 10): "live inside an upside-down Victorian mansion where furniture hangs from the ceiling",
    ("absurd", 11): "have eyebrows that flap like tiny wings whenever you're excited",
    ("absurd", 17): "be forced to start every phone call with 'ahoy matey'",
    ("absurd", 18): "have a fully prehensile six-foot lemur tail",
    ("absurd", 21): "have ears that rotate 360 degrees like satellite dishes",
    ("absurd", 23): "have every beverage taste 5% like pickle juice",
    ("absurd", 25): "have your yawn replaced by a vintage train whistle",
    ("absurd", 28): "have a live sports commentator narrate your parallel parking",
    ("absurd", 29): "have a neck that stretches four feet long like a giraffe",
    ("absurd", 30): "be legally required to wear giant squeaky flipper shoes in all libraries",
    ("absurd", 33): "have your reflection always lag two seconds behind you",
    ("absurd", 37): "have every shirt transform into a sequined disco vest",
    ("absurd", 38): "be haunted by a chaotic 1990s poltergeist who only rearranges your spice rack",
    ("absurd", 40): "own a massive housecat the size of a Shetland pony",
}

# Verified shared template stems extracted into question.prompt for #41..#5000
STEMS_BY_CATEGORY: dict[str, list[str]] = {
    "classic": [
        "travel back in time for one completely safe week to ",
        "have an everyday convenience upgrade where ",
        "have a minor permanent inconvenience where ",
        "instantly become a world-class master at ",
        "spend an all-expenses-paid month ",
        "have a lifetime supply of free ",
        "have the superpower to ",
        "give up ",
    ],
    "deep": [
        "have an honest, unfiltered three-hour conversation with ",
        "value more in your closest friendships ",
        "face a difficult personal truth where ",
        "solve one massive global challenge by ",
        "look back at age 85 and know that you ",
        "know with 100% certainty ",
        "choose a life defined by ",
        "have the gift to ",
    ],
    "absurd": [
        "have a completely useless magical power where you can ",
        "be cursed with a ridiculous social rule where ",
        "live in a bizarre alternate world where ",
        "compete in an absurd Olympic sport like ",
        "have an absurd animal sidekick who is ",
        "eat a bizarre culinary creation like ",
        "have a bizarre physical quirk where ",
        "wake up tomorrow to discover that ",
    ],
    "couples": [
        "tackle a couples challenge where you ",
        "deal with a partner quirk where they ",
        "have a partner whose superpower is ",
        "celebrate a major anniversary by ",
        "have a relationship habit where ",
        "have a partner who ",
        "spend a dream date night ",
        "live together in ",
    ],
    "spicy": [
        "try an adventurous 18+ experience like ",
        "kick off an unforgettable night with ",
        "roleplay a fantasy where ",
        "have a steamy hookup ",
        "dare your partner to ",
        "have a partner who ",
        "confess ",
    ],
}


def capitalize_option(text: str) -> str:
    text = text.strip()
    if not text:
        return text
    for i, ch in enumerate(text):
        if ch.isalpha():
            return text[:i] + ch.upper() + text[i + 1 :]
    return text


def clean_phrase(text: str) -> str:
    text = re.sub(r"\balways always\b", "always", text)
    return text.strip()


def load_existing_questions() -> dict[str, list[tuple[str, str, str]]]:
    by_cat: dict[str, list[tuple[str, str, str]]] = {}
    for file_path in sorted(glob.glob(str(ROOT / "src" / "data" / "questions" / "*.ts"))):
        if file_path.endswith("index.ts"):
            continue
        content = Path(file_path).read_text(encoding="utf-8")
        cat = Path(file_path).stem
        blocks = re.findall(
            r"id:\s*'([^']+)'[\s\S]*?optionA:\s*\{\s*en:\s*'([^']+)'[\s\S]*?optionB:\s*\{\s*en:\s*'([^']+)'",
            content,
        )
        by_cat[cat] = blocks
    return by_cat


def jaccard_words(a: str, b: str) -> float:
    wa = set(re.findall(r"\w+", a.lower()))
    wb = set(re.findall(r"\w+", b.lower()))
    return len(wa & wb) / max(1, len(wa | wb))


def deterministic_seed_votes(qid: str, pct_a: int, pct_b: int) -> tuple[int, int]:
    digest = hashlib.sha256(qid.encode("utf-8")).digest()
    raw = int.from_bytes(digest[:4], "big")
    total = 1200 + (raw % 1601)  # [1200..2800], matching existing dataset scale
    votes_a = max(1, round(total * pct_a / 100))
    votes_b = max(1, total - votes_a)
    # Guarantee computed percentages match pct_a / pct_b
    return votes_a, votes_b


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    existing_by_cat = load_existing_questions()

    with zipfile.ZipFile(DOCX_PATH) as zf:
        root = ET.fromstring(zf.read("word/document.xml"))

    ns = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
    body = root.find("w:body", ns)
    assert body is not None

    current_cat: str | None = None
    raw_items: list[tuple[str, int, str, int, int]] = []

    for p in body.findall(".//w:p", ns):
        p_style = p.find(".//w:pStyle", ns)
        st = (
            p_style.attrib.get("{http://schemas.openxmlformats.org/wordprocessingml/2006/main}val", "")
            if p_style is not None
            else ""
        )
        txt = "".join(t.text or "" for t in p.findall(".//w:t", ns)).strip()
        if st == "Heading1":
            for key, val in CAT_MAP.items():
                if key in txt.upper():
                    current_cat = val
                    break
        elif st == "QuestionItem":
            assert current_cat is not None
            m = QUESTION_RE.match(txt)
            assert m is not None, f"Failed to parse line: {txt}"
            num, body_q, pct_a, pct_b = m.groups()
            raw_items.append((current_cat, int(num), clean_phrase(body_q), int(pct_a), int(pct_b)))

    assert len(raw_items) == 25000, f"Expected 25000 items, got {len(raw_items)}"

    # Pass 1: single-', or ' clause vocabulary per category
    single_vocab: dict[str, set[str]] = {c: set() for c in CAT_MAP.values()}
    for cat, _num, bq, _pa, _pb in raw_items:
        ors = list(re.finditer(r",\s+or\s+", bq, re.IGNORECASE))
        if len(ors) == 1:
            single_vocab[cat].add(bq[: ors[0].start()].strip())
            single_vocab[cat].add(bq[ors[0].end() :].strip())

    # Pass 2: split A/B deterministically
    split_items: list[tuple[str, int, str, str, int, int]] = []
    all_b_by_cat: dict[str, set[str]] = {c: set() for c in CAT_MAP.values()}
    for cat, num, bq, pa, pb in raw_items:
        ors = list(re.finditer(r",\s+or\s+", bq, re.IGNORECASE))
        if len(ors) == 1:
            m = ors[0]
        elif len(ors) == 3:
            m = ors[1]
        else:
            cands = [
                o
                for o in ors
                if (bq[: o.start()].strip() in single_vocab[cat])
                or (bq[o.end() :].strip() in single_vocab[cat])
            ]
            assert len(cands) == 1, f"Ambiguous split in {cat}#{num}: {bq}"
            m = cands[0]

        a = clean_phrase(bq[: m.start()])
        b = clean_phrase(bq[m.end() :])
        if (cat, num) in STANDALONE_B_FIXES:
            b = STANDALONE_B_FIXES[(cat, num)]
        split_items.append((cat, num, a, b, pa, pb))
        if num > 40:
            all_b_by_cat[cat].add(b)

    # Pass 3: deduplicate vs existing 90, extract stems, register unique prompts & phrases
    prompt_registry: dict[tuple[str, str], int] = {}
    prompts_list: list[dict] = []

    phrase_registry: dict[tuple[str, int, str], int] = {}
    phrases_list: list[dict] = []

    parsed_questions: list[dict] = []
    skipped_dupes: list[dict] = []
    seen_pairs: set[tuple[str, str, str]] = set()

    for cat, num, a, b, pa, pb in split_items:
        # Check similarity against existing 90
        is_dupe = False
        for eq_id, eq_a, eq_b in existing_by_cat.get(cat, []):
            sim = jaccard_words(f"{a} {b}", f"{eq_a} {eq_b}")
            if sim >= 0.85:
                is_dupe = True
                skipped_dupes.append({"docx": f"{cat}#{num}", "existing": eq_id, "similarity": round(sim, 3)})
                break
        if is_dupe:
            continue

        # Check exact stem match (only #41..#5000 where tail is in B-pool and B doesn't repeat the stem)
        prompt_id = -1
        opt_a_raw = a
        opt_b_raw = b
        if num > 40:
            for stem in STEMS_BY_CATEGORY[cat]:
                if a.startswith(stem) and not b.startswith(stem):
                    tail = a[len(stem) :].strip()
                    if tail in all_b_by_cat[cat]:
                        prompt_key = (cat, stem)
                        if prompt_key not in prompt_registry:
                            pid = len(prompts_list)
                            prompt_registry[prompt_key] = pid
                            prompts_list.append(
                                {
                                    "id": pid,
                                    "category": cat,
                                    "stem": stem,
                                    "en": f"Would you rather {stem.rstrip()}…",
                                    "sampleTails": [],
                                }
                            )
                        prompt_id = prompt_registry[prompt_key]
                        opt_a_raw = tail
                        if len(prompts_list[prompt_id]["sampleTails"]) < 4:
                            for cand in (opt_a_raw, opt_b_raw):
                                if cand not in prompts_list[prompt_id]["sampleTails"]:
                                    prompts_list[prompt_id]["sampleTails"].append(cand)
                        break

        opt_a_en = capitalize_option(opt_a_raw)
        opt_b_en = capitalize_option(opt_b_raw)

        pair_sig = (cat, opt_a_en.lower(), opt_b_en.lower())
        rev_sig = (cat, opt_b_en.lower(), opt_a_en.lower())
        assert pair_sig not in seen_pairs and rev_sig not in seen_pairs, f"Duplicate pair: {cat}#{num}"
        seen_pairs.add(pair_sig)

        def get_phrase_id(text: str) -> int:
            key = (cat, prompt_id, text)
            if key not in phrase_registry:
                ph_id = len(phrases_list)
                phrase_registry[key] = ph_id
                phrases_list.append(
                    {
                        "id": ph_id,
                        "category": cat,
                        "promptId": prompt_id,
                        "promptEn": prompts_list[prompt_id]["en"] if prompt_id >= 0 else "Would you rather…",
                        "en": text,
                    }
                )
            return phrase_registry[key]

        pa_id = get_phrase_id(opt_a_en)
        pb_id = get_phrase_id(opt_b_en)

        qid = f"{cat}-wyr-{num:04d}"
        seed_a, seed_b = deterministic_seed_votes(qid, pa, pb)

        parsed_questions.append(
            {
                "id": qid,
                "category": cat,
                "docNum": num,
                "promptId": prompt_id,
                "phraseAId": pa_id,
                "phraseBId": pb_id,
                "seedVotesA": seed_a,
                "seedVotesB": seed_b,
                "pctA": pa,
                "pctB": pb,
            }
        )

    (OUT_DIR / "parsed_questions.json").write_text(
        json.dumps(parsed_questions, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    (OUT_DIR / "translation_manifest.json").write_text(
        json.dumps(
            {
                "prompts": prompts_list,
                "phrases": phrases_list,
                "skippedDuplicates": skipped_dupes,
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )

    print(f"Parsed questions kept: {len(parsed_questions)}")
    print(f"Skipped duplicates: {skipped_dupes}")
    print(f"Unique shared prompt stems: {len(prompts_list)}")
    print(f"Unique option phrases to translate: {len(phrases_list)}")
    by_cat_counts = {c: sum(1 for q in parsed_questions if q["category"] == c) for c in CAT_MAP.values()}
    print(f"Per-category counts: {by_cat_counts}")


if __name__ == "__main__":
    main()
