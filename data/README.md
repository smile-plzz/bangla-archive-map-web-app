# Data

`public/data/*.json` is generated. Do not edit it by hand; run:

```
python scripts/build_data.py --strict
```

## Inputs

| Layer | Source | Read from |
|---|---|---|
| `cht` | [bangladesh-mountain-geopolitics-paper](https://github.com/smile-plzz/bangladesh-mountain-geopolitics-paper) | `database/exports/{events,sources,claims,evidence,actors,event_participants}.csv` |
| `memory` | [politics-of-remembering-1971-paper](https://github.com/smile-plzz/politics-of-remembering-1971-paper) | `evidence/administration-chronology.csv` |
| `1971` | this repo | `data/1971/sites.csv` (rows with `review_status=approved` only) |

Paths default to local checkouts (`~/bangladesh-mountain-geopolitics-paper` and
`politics-of-remembering-1971-paper` next to this repo); override with `--cht` / `--memory1971`.
The source repos are read only. Fix errors there, then rebuild here.

## Sources of an event

CHT events list every source cited inline (`[SRC-…]` in any text field) plus every source attached to the
event through `claims.csv` → `evidence.csv`. Events with none are shown with a "No source linked yet" notice;
the build prints them as `WARN`.

## Verification

CHT values are used as-is: verified, corroborated, reported, contested, disputed_attribution, unverified.

The 1971-memory repo grades confidence A/B/C. Mapped conservatively:

| Grade | Meaning in that repo | Shown as |
|---|---|---|
| A | official text located | verified |
| B | secondary chronology only | reported |
| C | lead not yet checked | unverified |

## Places (`gazetteer.csv`)

Every event points at a gazetteer row. `precision` says what the marker means:

- `site`: the event happened there (coordinates approximate to a few hundred metres; rows marked "check before v1.0" need a second look).
- `locality` / `upazila`: the marker is at the named village or town, or at the upazila centre if the village is not on the map data.
- `district` / `region`: the source names only the district or region; the marker is at its centre.
- `country`: national in scope; the marker is at the capital.

District centroids are computed from the geoBoundaries ADM2 polygons in `public/geo/bd-adm2.json`.
`memory1971_places.csv` pins each 1971-memory event to a gazetteer row, with the reason.

## 1971 sites (`data/1971/`)

`sites.csv` has 29 rows (23 war events, 6 memorials), all `review_status=draft`, so none are published yet.
`sources.csv` lists their sources, with the date each was last opened.

Each statement in a row carries its source inline (`[SRC-71-…]`), in English and Bangla. The build fails if a tag
is missing from the row's `source_ids` or from `sources.csv`, for drafts too.

Sources are mainly Banglapedia and newspapers. Wikipedia is used only where nothing better was found, or to show a
competing figure or date. Grades follow these rules:

- `verified`: an official or primary source was read.
- `corroborated`: at least two different publishers agree. Two Banglapedia articles count as one publisher.
- `reported`: one publisher, or one plus Wikipedia.
- `contested`: sources disagree on what happened, when, or how many were killed; both sides are in `competing_accounts`.

Casualty figures are given with the source that states them. Rows at the same spot share a `place_id`, so they
appear as one marker; their place columns must be identical. `precision=upazila` means the village is not in
OpenStreetMap and the marker is at the upazila centre or town.

### Reviewing a row

1. Preview: `python scripts/build_data.py --include-drafts`, then `npm run dev`. Drafts have a "Draft" badge.
2. Open the row's sources and check the English, the Bangla, the date and the grade. `review_note` says what
   changed from the first draft or still needs attention; it is not published.
3. Set `review_status` to `approved`.
4. Rebuild with `python scripts/build_data.py --strict` (no `--include-drafts`) and commit. The layer appears on
   the site as soon as one row is approved. A test fails if drafts are committed.

## Bangla text (`data/translations/`)

`titles_bn.csv` has Bangla titles and `texts_bn.csv` Bangla summaries and competing accounts for the CHT and
1971-memory events, translated with AI. Rows marked `machine` show a notice in the
event panel; set `review_status` to `reviewed` to remove it. If the English changes upstream, the build ignores the
old translation, shows the English and prints a `WARN`; update both the `_en` and `_bn` columns to fix it. The build
fails if a Bangla text cites different sources from the English. Established facts, civilian impact and actors are
still English only and are marked so in the Bangla view.

## Boundaries

`public/geo/bd-adm2.json`: geoBoundaries gbOpen BGD ADM2 (2020; Bangladesh Bureau of Statistics, OCHA ROAP;
CC BY 3.0 IGO), simplified (Douglas–Peucker, 0.002°) and rounded to 3 decimals.
