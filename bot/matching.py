"""Match a district name typed by a farmer (Khmer or English) to one of the covered districts."""

from __future__ import annotations

import difflib
import re
import unicodedata
from dataclasses import dataclass

from data import District

# Words people often add around a district name; removed before matching.
_FILLER = [
    "district", "srok", "khan", "province", "khett", "khet",
    "ស្រុក", "ខណ្ឌ", "ខេត្ត", "ក្រុង",
]


def normalize(text: str) -> str:
    text = unicodedata.normalize("NFC", text).lower()
    for word in _FILLER:
        text = text.replace(word, " ")
    # Drop punctuation, spaces and Khmer zero-width/sign characters people type differently.
    text = re.sub(r"[\s\-_'’.,/()\u200b\u200c\u200d\u17d4\u17d5]+", "", text)
    return text


@dataclass(frozen=True)
class MatchResult:
    exact: District | None
    suggestions: list[District]


def match_district(text: str, districts: dict[str, District], limit: int = 3) -> MatchResult:
    query = normalize(text)
    if not query:
        return MatchResult(None, [])

    names: dict[str, District] = {}
    for d in districts.values():
        names[normalize(d.name_en)] = d
        names[normalize(d.name_km)] = d

    if query in names:
        return MatchResult(names[query], [])

    # The typed text is a province name: offer all of its districts.
    province = [d for d in districts.values() if query in (normalize(d.province_en), normalize(d.province_km))]
    if province:
        return MatchResult(None, sorted(province, key=lambda d: d.name_en))

    suggestions: list[District] = []

    def add(d: District) -> None:
        if d not in suggestions:
            suggestions.append(d)

    # 1. The typed text is part of a name, or a name is part of the text ("Kandal Stueng" from "stueng").
    for key, d in names.items():
        if len(query) >= 3 and (query in key or key in query):
            add(d)
    # 2. Spelling mistakes.
    for key in difflib.get_close_matches(query, list(names), n=limit * 2, cutoff=0.6):
        add(names[key])

    if len(suggestions) == 1 and difflib.SequenceMatcher(None, query, normalize(suggestions[0].name_en)).ratio() > 0.85:
        return MatchResult(suggestions[0], [])
    return MatchResult(None, suggestions[:limit])
