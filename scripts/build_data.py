"""Build public/data/*.json from the research repos.

Reads (never writes) the CHT and 1971-memory paper repos, joins every event
to data/gazetteer.csv, validates, and writes the JSON the site loads.

    python scripts/build_data.py --strict
    python scripts/build_data.py --cht PATH --memory1971 PATH

Standard library only.
"""
from __future__ import annotations

import argparse
import csv
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HOME = Path.home()
DEFAULT_CHT = HOME / "bangladesh-mountain-geopolitics-paper"
DEFAULT_MEM = ROOT.parent / "politics-of-remembering-1971-paper"

VERIFICATION = ["verified", "corroborated", "reported", "contested", "disputed_attribution", "unverified"]
# 1971-memory repo grades sources A/B/C. A = official text located; B = secondary
# chronology only; C = lead not yet checked. Mapped conservatively.
GRADE_MAP = {"A": "verified", "B": "reported", "C": "unverified"}
PLACE_PRECISION = {"site", "locality", "upazila", "district", "region", "country"}
DATE_RE = re.compile(r"^\d{4}(-\d{2}(-\d{2})?)?$")
# "SRC-HIST-004, -008" means SRC-HIST-004 and SRC-HIST-008.
SRC_SHORT_RE = re.compile(r"(SRC-[A-Z]+-)(\d+),\s*-(\d+)")
# "SRC-BASE-011 to -015" means all five.
SRC_RANGE_RE = re.compile(r"(SRC-[A-Z]+-)(\d+) to -(\d+)")
SRC_RE = re.compile(r"\[?(SRC-[A-Z0-9-]+)\]?")


def read_csv(path: Path) -> list[dict[str, str]]:
    with path.open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def clean(s: str | None) -> str:
    return (s or "").strip()


def localized(en: str, bn: str | None) -> dict[str, str]:
    return {"en": clean(en), **({"bn": clean(bn)} if clean(bn) else {})}


def expand_refs(s: str) -> str:
    """Write shorthand source ids out in full, so every cited source is linked."""
    s = SRC_RANGE_RE.sub(
        lambda m: ", ".join(f"{m[1]}{n:0{len(m[2])}d}" for n in range(int(m[2]), int(m[3]) + 1)), s)
    prev = None
    while prev != s:
        prev, s = s, SRC_SHORT_RE.sub(r"\1\2, \1\3", s)
    return s


def precision_of(start: str, declared: str) -> str:
    if declared in {"day", "month", "year", "range"}:
        return declared
    return {4: "year", 7: "month", 10: "day"}.get(len(start), "year")


def load_places() -> dict[str, dict]:
    places = {}
    for r in read_csv(ROOT / "data/gazetteer.csv"):
        places[r["place_id"]] = {
            "id": r["place_id"],
            "name": {"en": r["name_en"], "bn": r["name_bn"]},
            "lat": float(r["lat"]),
            "lng": float(r["lng"]),
            "precision": r["precision"],
            "parentId": clean(r["parent_id"]) or None,
            "coordSource": r["coord_source"],
        }
    return places


def load_cht(root: Path, warnings: list[str]) -> tuple[list[dict], dict[str, dict]]:
    exports = root / "database/exports"
    sources = {}
    for r in read_csv(exports / "sources.csv"):
        sources[r["source_id"]] = {
            "id": r["source_id"],
            "title": clean(r["title"]),
            "author": clean(r["author"]) or None,
            "url": clean(r["url"]) or clean(r["archive_url"]) or None,
            "date": clean(r["publication_date"]) or None,
            "type": clean(r["source_type"]) or None,
        }
    # Event -> claims -> evidence -> sources (in addition to inline [SRC-...] tags).
    claim_event = {c["claim_id"]: clean(c["event_id"]) for c in read_csv(exports / "claims.csv")}
    linked: dict[str, list[str]] = {}
    for ev in read_csv(exports / "evidence.csv"):
        eid = claim_event.get(ev["claim_id"])
        if eid:
            linked.setdefault(eid, []).append(ev["source_id"])
    actors = {a["actor_id"]: clean(a["name"]) for a in read_csv(exports / "actors.csv")}
    participants: dict[str, list[dict]] = {}
    for p in read_csv(exports / "event_participants.csv"):
        participants.setdefault(p["event_id"], []).append({
            "name": actors.get(p["actor_id"], p["actor_id"]),
            "role": clean(p["involvement_type"]).replace("_", " "),
            "attribution": clean(p["attribution_status"]) or None,
        })
    events = []
    for r in read_csv(exports / "events.csv"):
        r = {k: expand_refs(v or "") for k, v in r.items()}
        text_fields = ["summary", "established_facts", "competing_accounts", "civilian_impact", "state_response", "investigation"]
        refs: list[str] = []
        for fld in text_fields:
            for m in SRC_RE.findall(r.get(fld, "")):
                if m not in refs:
                    refs.append(m)
        for m in linked.get(r["event_id"], []):
            if m not in refs:
                refs.append(m)
        loc = clean(r["location_id"])
        if not loc:
            warnings.append(f"{r['event_id']}: no location_id in source repo; pinned national (LOC-BD)")
            loc = "LOC-BD"
        events.append({
            "id": r["event_id"],
            "layer": "cht",
            "title": {"en": clean(r["title"])},
            "type": clean(r["event_type"]),
            "start": clean(r["start_date"]),
            "end": clean(r["end_date"]) or None,
            "precision": precision_of(clean(r["start_date"]), clean(r["date_precision"])),
            "placeId": loc,
            "summary": {"en": clean(r["summary"])},
            "facts": clean(r["established_facts"]) or None,
            "competingAccounts": clean(r["competing_accounts"]) or None,
            "civilianImpact": clean(r["civilian_impact"]) or None,
            "verification": clean(r["verification_status"]),
            "sourceIds": refs,
            "actors": participants.get(r["event_id"], []),
        })
    return events, sources


def load_memory(root: Path, warnings: list[str]) -> tuple[list[dict], dict[str, dict]]:
    rows = read_csv(root / "evidence/administration-chronology.csv")
    pins = {r["event_id"]: r["place_id"] for r in read_csv(ROOT / "data/memory1971_places.csv")}
    events, sources = [], {}
    for r in rows:
        eid = r["event_id"]
        src_ids = []
        for kind, col in (("P", "primary_source_locator"), ("S", "secondary_source_locator")):
            url = clean(r[col])
            if url:
                sid = f"MEM-{eid}-{kind}"
                sources[sid] = {
                    "id": sid,
                    "title": clean(r["legal_or_admin_instrument"]) if kind == "P" else "Secondary chronology",
                    "author": None,
                    "url": url if url.startswith("http") else None,
                    "date": None,
                    "type": "primary_document" if kind == "P" else "secondary",
                }
                src_ids.append(sid)
        if eid not in pins:
            warnings.append(f"MEM {eid}: not in memory1971_places.csv; pinned national (LOC-BD)")
        grade = clean(r["confidence"])
        events.append({
            "id": f"MEM-{eid}",
            "layer": "memory",
            "title": {"en": clean(r["description"])},
            "type": clean(r["event_type"]),
            "start": clean(r["date_start"]),
            "end": (clean(r["date_end"]) if clean(r["date_end"]) != clean(r["date_start"]) else None) or None,
            "precision": precision_of(clean(r["date_start"]), ""),
            "placeId": pins.get(eid, "LOC-BD"),
            "summary": {"en": "; ".join(x for x in [clean(r["legal_or_admin_instrument"]), clean(r["relevance_to_1971_memory"])] if x)},
            "facts": clean(r["source_status"]) or None,
            "competingAccounts": clean(r["contrary_or_qualifying_evidence"]) or None,
            "civilianImpact": None,
            "verification": GRADE_MAP.get(grade, "unverified"),
            "sourceIds": src_ids,
            "period": clean(r["administration_or_period"]) or None,
        })
    return events, sources


def load_1971_sites(errors: list[str], include_drafts: bool = False) -> tuple[list[dict], dict[str, dict], dict[str, dict]]:
    """data/1971/sites.csv: hand-curated; only review_status=approved rows unless include_drafts."""
    path = ROOT / "data/1971/sites.csv"
    if not path.exists():
        return [], {}, {}
    sources = {}
    for r in read_csv(ROOT / "data/1971/sources.csv"):
        sources[r["source_id"]] = {
            "id": r["source_id"],
            "title": clean(r["title"]),
            "author": clean(r["author"]) or None,
            "url": clean(r["url"]) or None,
            "date": None,
            "type": clean(r["source_type"]) or None,
        }
    events, places = [], {}
    for r in read_csv(path):
        status = clean(r["review_status"])
        eid = f"E71-{r['site_id']}"
        if status not in {"draft", "approved"}:
            errors.append(f"{eid}: unknown review_status {status!r}")
        # Checked for every row, so a draft cannot break the build on the day it is approved.
        src_ids = [s for s in clean(r["source_ids"]).split(";") if s]
        if not src_ids:
            errors.append(f"{eid}: no source_ids")
        texts = {k: clean(r[k]) for k in ("summary_en", "summary_bn", "competing_accounts", "competing_accounts_bn")}
        for col, text in texts.items():
            for tag in SRC_RE.findall(text):
                if tag not in src_ids:
                    errors.append(f"{eid}: {col} cites {tag}, which is not in source_ids")
        for s in src_ids:
            if s not in sources:
                errors.append(f"{eid}: source {s} not in data/1971/sources.csv")
        # Rows at the same spot share a place_id: one marker, several events.
        place = {
            "id": r["place_id"],
            "name": {"en": r["name_en"], "bn": clean(r["name_bn"]) or r["name_en"]},
            "lat": float(r["lat"]),
            "lng": float(r["lng"]),
            "precision": clean(r["precision"]),
            "parentId": None,
            "coordSource": clean(r["coord_source"]),
        }
        if place["precision"] not in PLACE_PRECISION:
            errors.append(f"{eid}: unknown place precision {place['precision']!r}")
        if places.setdefault(place["id"], place) != place:
            errors.append(f"{eid}: {place['id']} is described differently in another row")
        if status != "approved" and not include_drafts:
            continue
        events.append({
            "id": eid,
            "layer": "1971",
            "title": localized(r["title_en"], r["title_bn"]),
            "type": clean(r["type"]),
            "start": clean(r["start"]),
            "end": clean(r["end"]) or None,
            "precision": precision_of(clean(r["start"]), clean(r["precision_date"])),
            "placeId": place["id"],
            "summary": localized(texts["summary_en"], texts["summary_bn"]),
            "facts": None,
            "competingAccounts": texts["competing_accounts"] or None,
            **({"competingAccountsBn": texts["competing_accounts_bn"]} if texts["competing_accounts_bn"] else {}),
            "civilianImpact": None,
            "verification": clean(r["verification"]),
            "sourceIds": src_ids,
            **({"draft": True} if status == "draft" else {}),
        })
    return events, sources, places


def apply_bn_titles(events: list[dict], warnings: list[str]) -> None:
    """Add Bangla titles from data/translations/titles_bn.csv.

    A row is used only while its title_en still equals the event's English title, so a
    title edited upstream falls back to English instead of showing a stale translation.
    """
    rows = {r["event_id"]: r for r in read_csv(ROOT / "data/translations/titles_bn.csv")}
    for e in events:
        if "bn" in e["title"]:
            continue
        r = rows.get(e["id"])
        if not r:
            warnings.append(f"{e['id']}: no Bangla title")
        elif clean(r["title_en"]) != e["title"]["en"]:
            warnings.append(f"{e['id']}: Bangla title is stale (English title changed)")
        else:
            e["title"]["bn"] = clean(r["title_bn"])
            if clean(r["review_status"]) != "reviewed":
                e["bnMachine"] = True


def apply_bn_texts(events: list[dict], warnings: list[str], errors: list[str]) -> None:
    """Add Bangla summaries and competing accounts from data/translations/texts_bn.csv.

    Same staleness rule as titles. Both languages must cite the same sources.
    """
    rows = {(r["event_id"], r["field"]): r for r in read_csv(ROOT / "data/translations/texts_bn.csv")}
    for e in events:
        if e["layer"] == "1971":  # carries its own Bangla text in sites.csv
            continue
        for field, en in (("summary", e["summary"]["en"]), ("competing", e["competingAccounts"])):
            if not en:
                continue
            r = rows.get((e["id"], field))
            if not r:
                if re.search(r"[A-Za-z]", SRC_RE.sub("", en)):
                    warnings.append(f"{e['id']}: no Bangla {field}")
                    continue
                bn = en  # source tags only; nothing to translate
            elif clean(r["text_en"]) != en:
                warnings.append(f"{e['id']}: Bangla {field} is stale (English text changed)")
                continue
            else:
                bn = clean(r["text_bn"])
                if sorted(SRC_RE.findall(bn)) != sorted(SRC_RE.findall(en)):
                    errors.append(f"{e['id']}: Bangla {field} cites different sources from the English")
                if clean(r["review_status"]) != "reviewed":
                    e["bnMachine"] = True
            if field == "summary":
                e["summary"]["bn"] = bn
            else:
                e["competingAccountsBn"] = bn


def validate(events, places, sources, warnings) -> list[str]:
    errors = []
    seen = set()
    for e in events:
        if e["id"] in seen:
            errors.append(f"{e['id']}: duplicate id")
        seen.add(e["id"])
        if e["placeId"] not in places:
            errors.append(f"{e['id']}: place {e['placeId']} not in gazetteer")
        if not DATE_RE.match(e["start"]):
            errors.append(f"{e['id']}: bad start date {e['start']!r}")
        if e["end"] and not DATE_RE.match(e["end"]):
            errors.append(f"{e['id']}: bad end date {e['end']!r}")
        if e["verification"] not in VERIFICATION:
            errors.append(f"{e['id']}: unknown verification {e['verification']!r}")
        for s in e["sourceIds"]:
            if s not in sources:
                errors.append(f"{e['id']}: source {s} not found")
        if not e["sourceIds"]:
            warnings.append(f"{e['id']}: no source reference")
    return errors


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--cht", type=Path, default=DEFAULT_CHT)
    ap.add_argument("--memory1971", type=Path, default=DEFAULT_MEM)
    ap.add_argument("--strict", action="store_true", help="exit non-zero on any error")
    ap.add_argument("--include-drafts", action="store_true",
                    help="local preview only: include 1971 rows with review_status=draft (never commit this output)")
    args = ap.parse_args()

    warnings: list[str] = []
    errors: list[str] = []
    places = load_places()
    cht_events, cht_sources = load_cht(args.cht, warnings)
    mem_events, mem_sources = load_memory(args.memory1971, warnings)
    s71_events, s71_sources, s71_places = load_1971_sites(errors, args.include_drafts)
    places.update(s71_places)

    events = cht_events + mem_events + s71_events
    apply_bn_titles(events, warnings)
    apply_bn_texts(events, warnings, errors)
    all_sources = {**cht_sources, **mem_sources, **s71_sources}
    errors += validate(events, places, all_sources, warnings)

    used = {s for e in events for s in e["sourceIds"]}
    sources = {k: v for k, v in all_sources.items() if k in used}
    used_places = {e["placeId"] for e in events}
    events.sort(key=lambda e: (e["start"], e["id"]))

    out = ROOT / "public/data"
    out.mkdir(parents=True, exist_ok=True)
    meta = {
        "drafts": args.include_drafts,
        "counts": {"cht": len(cht_events), "memory": len(mem_events), "1971": len(s71_events),
                   "places": len(used_places), "sources": len(sources)},
        "sourceRepos": {
            "cht": "https://github.com/smile-plzz/bangladesh-mountain-geopolitics-paper",
            "memory": "https://github.com/smile-plzz/politics-of-remembering-1971-paper",
        },
    }
    for name, data in (("events", events),
                       ("places", [p for p in places.values() if p["id"] in used_places]),
                       ("sources", sources),
                       ("meta", meta)):
        (out / f"{name}.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    print(f"events: cht={len(cht_events)} memory={len(mem_events)} 1971={len(s71_events)} total={len(events)}")
    print(f"places used={len(used_places)} sources used={len(sources)}")
    for w in warnings:
        print("WARN", w)
    for e in errors:
        print("ERROR", e)
    if errors and args.strict:
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
