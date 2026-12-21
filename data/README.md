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

Paths default to the local checkouts (`~/bangladesh-mountain-geopolitics-paper`,
`~/.gemini/antigravity/scratch/politics-of-remembering-1971-paper`); override with `--cht` / `--memory1971`.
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
- `district` / `region`: the source names only the district or region; the marker is at its centre.
- `country`: national in scope; the marker is at the capital.

District centroids are computed from the geoBoundaries ADM2 polygons in `public/geo/bd-adm2.json`.
`memory1971_places.csv` pins each 1971-memory event to a gazetteer row, with the reason.

## 1971 sites (`data/1971/sites.csv`)

First draft: 29 rows (23 war events, 6 memorials), all `review_status=draft`, so none are published yet.
Preview them locally with `python scripts/build_data.py --include-drafts` (adds a "Draft" banner and badges);
rebuild without the flag before committing. A test fails if drafts are committed.

Every draft row cites one Wikipedia article, so all are graded `reported` (or `contested` where the article
records disagreement). Before approving a row, check it against Banglapedia or a primary/peer-reviewed source
and replace the source. Coordinates come from OpenStreetMap or Wikipedia (see `coord_source`); where neither
had the village, the row sits at the district centre with `precision=district`. `precision=locality` means the
named village or town.

Columns: `site_id,title_en,title_bn,name_en,name_bn,type,start,end,precision_date,lat,lng,precision,coord_source,summary_en,competing_accounts,verification,source_title,source_url,review_status`.
Each row needs a citable source. Casualty figures are given as a range with the source that states them,
never as one number. Rows stay out of the build until `review_status=approved`.

## Boundaries

`public/geo/bd-adm2.json`: geoBoundaries gbOpen BGD ADM2 (2020; Bangladesh Bureau of Statistics, OCHA ROAP;
CC BY 3.0 IGO), simplified (Douglas–Peucker, 0.002°) and rounded to 3 decimals.
