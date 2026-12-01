#!/usr/bin/env python3
"""
Validates scripts/data/translations.json against scripts/data/translation_manifest.json.
Checks 100% ID coverage, Cyrillic presence, numeric preservation, length bounds,
and flags suspicious untranslated Latin spans.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "scripts" / "data"

ALLOWED_LATIN = {
    "wi-fi", "wifi", "gps", "vip", "dj", "iq", "led", "tv", "usb", "ai", "rpg",
    "asmr", "suv", "mri", "spa", "vr", "pc", "ikea", "netflix", "youtube",
    "tiktok", "instagram", "zoom", "tinder", "spotify", "uber", "airbnb",
    "tesla", "ferrari", "lamborghini", "nutella", "dorito", "doritos",
    "oscar", "oscars", "broadway", "mba", "phd", "ceo", "html", "pdf",
    "lego", "tupperware", "michelin", "jeju", "mary-poppins", "poppins",
    "taco", "tacos", "sushi", "karaoke", "dj-ing", "iphone", "ipad", "siri",
    "alexa", "google", "amazon", "disney", "marvel", "starbucks", "croissant",
    "latte", "espresso", "tabasco", "sriracha", "cheetos", "oreo", "oreos",
    "m&m", "m&ms", "bluetooth", "facetime", "whatsapp", "podcast", "pod",
    "emoji", "memes", "meme", "gif", "gifs", "selfie", "vlog", "blog",
    "ufo", "nasa", "fbi", "cia", "mph", "am", "pm", "km", "kg", "lbs",
    "x-ray", "3d", "4k", "hd", "qr", "atm", "pin", "id", "sim", "app",
    "apps", "kamasutra", "kama", "sutra", "bbq", "rodeo", "jedi", "sith",
    "harry", "potter", "hogwarts", "pokemon", "minecraft", "fortnite",
    "gta", "sims", "lego", "uno", "monopoly", "jenga", "twister",
    "champagne", "tequila", "prosecco", "martini", "mojito", "cocktail",
    "jacuzzi", "sauna", "rooftop", "airbnb", "uber", "lyft", "venmo",
    "paypal", "bitcoin", "crypto", "nft", "nfts", "vr", "ar", "esports",
    "d&d", "dnd", "cosplay", "anime", "manga", "k-pop", "kpop", "hip-hop",
    "r&b", "jazz", "rock", "pop", "disco", "funk", "techno", "edm",
    "retro", "vintage", "sushi", "ramen", "tacos", "burrito", "nachos",
    "guacamole", "salsa", "wasabi", "teriyaki", "matcha", "boba", "chai",
    "smoothie", "milkshake", "cupcake", "brownie", "brownies", "pancake",
    "waffle", "waffles", "donut", "donuts", "bagel", "bagels", "pretzel",
    "pretzels", "cheesecake", "tiramisu", "gelato", "sorbet", "fondue",
    "barista", "sommelier", "concierge", "chauffeur", "paparazzi",
    "yacht", "penthouse", "loft", "bungalow", "chalet", "villa",
    "safari", "kayak", "paddleboard", "snorkel", "scuba", "bungee",
    "skydive", "paragliding", "zipline", "jetski", "jet-ski",
}


def main() -> int:
    manifest = json.loads((DATA_DIR / "translation_manifest.json").read_text(encoding="utf-8"))
    prompts = manifest["prompts"]
    phrases = manifest["phrases"]

    prompt_tr = json.loads((DATA_DIR / "prompt_translations.json").read_text(encoding="utf-8"))
    tr_path = DATA_DIR / "translations.json"
    if not tr_path.exists():
        print("ERROR: scripts/data/translations.json does not exist yet.")
        return 1

    translations: dict[str, str] = json.loads(tr_path.read_text(encoding="utf-8"))
    errors: list[dict] = []
    warnings: list[dict] = []

    # Validate prompt translations
    for p in prompts:
        ru = prompt_tr.get(str(p["id"]), "").strip()
        if not ru or not re.search(r"[а-яА-ЯёЁ]", ru):
            errors.append({"type": "prompt", "id": p["id"], "reason": "missing_or_no_cyrillic"})

    # Validate phrase translations
    for ph in phrases:
        pid_str = str(ph["id"])
        en = ph["en"]
        ru = translations.get(pid_str, "").strip()
        if not ru:
            errors.append({"id": ph["id"], "reason": "missing", "en": en})
            continue
        if not re.search(r"[а-яА-ЯёЁ]", ru):
            errors.append({"id": ph["id"], "reason": "no_cyrillic", "en": en, "ru": ru})
            continue

        ratio = len(ru) / max(1, len(en))
        if ratio < 0.35 or ratio > 2.8:
            warnings.append({"id": ph["id"], "reason": f"length_ratio_{ratio:.2f}", "en": en, "ru": ru})

        # Check multi-word untranslated Latin sequences (3+ consecutive Latin words or unknown 5+ char words)
        latin_seqs = re.findall(r"[A-Za-z]{2,}(?:\s+[A-Za-z]{2,}){2,}", ru)
        if latin_seqs:
            errors.append({"id": ph["id"], "reason": f"untranslated_latin_seq:{latin_seqs}", "en": en, "ru": ru})
            continue

        for word in re.findall(r"[A-Za-z][A-Za-z0-9'-]*", ru):
            lw = word.lower().strip("'-")
            if len(lw) >= 4 and lw not in ALLOWED_LATIN and lw not in en.lower():
                warnings.append({"id": ph["id"], "reason": f"latin_word:{word}", "en": en, "ru": ru})
            elif len(lw) >= 5 and lw not in ALLOWED_LATIN:
                warnings.append({"id": ph["id"], "reason": f"unallowed_latin:{word}", "en": en, "ru": ru})

        # Check digits preservation (skip simple '10/10' or times if formatted differently, check big numbers >= 10)
        en_nums = set(re.findall(r"\b\d{2,}\b", en))
        ru_nums = set(re.findall(r"\b\d{2,}\b", ru))
        missing_nums = {n for n in en_nums if n not in ru_nums and n not in {"18"}}
        # allow '100%' -> '100%' or 'сто', '24' -> '24', etc.
        if missing_nums:
            warnings.append({"id": ph["id"], "reason": f"missing_numbers:{sorted(missing_nums)}", "en": en, "ru": ru})

    print(f"Prompts checked: {len(prompts)}, Phrases checked: {len(phrases)}")
    print(f"Hard errors: {len(errors)}, Warnings: {len(warnings)}")
    if errors:
        print("Sample errors:", json.dumps(errors[:15], ensure_ascii=False, indent=2))
    if warnings:
        print("Sample warnings:", json.dumps(warnings[:15], ensure_ascii=False, indent=2))

    (DATA_DIR / "validation_report.json").write_text(
        json.dumps({"errors": errors, "warnings": warnings}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
