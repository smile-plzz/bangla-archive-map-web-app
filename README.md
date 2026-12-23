# Bangla Archive Map

An interactive map and timeline of sourced events in Bangladesh history, in English and Bangla.
Every event shows its verification grade, and competing accounts are shown next to the main account.

Live: https://bangla-archive-map-web-app.vercel.app

Layers:

- **Chittagong Hill Tracts**: 155 events, 1713 to today, from the CHT geopolitics research project.
- **Politics of memory**: 20 constitutional, legal and political events that shaped how 1971 is remembered.
- **1971 Liberation War**: 29 battles, killing fields and memorials, drafted and sourced; not published until each row is reviewed.

## Run

```
npm install
npm run dev        # http://localhost:5173
npm test
npm run build
```

Rebuild data after the research repos change:

```
python scripts/build_data.py --strict
```

See [`data/README.md`](data/README.md) for inputs, verification mapping, how places are located, and how to review
1971 rows and Bangla text.

## Stack

Vite, React 18, TypeScript, Tailwind, MapLibre GL. Basemap: [OpenFreeMap](https://openfreemap.org) (no API key).
Static site; deploys to Vercel from `main`.

URL state is shareable: `?from=1975&to=1997&layers=cht&place=LOC-BD-RAN&event=EVT-…&lang=bn`.

## Caveats

The underlying research was compiled with AI-assisted tools and audited against its sources, but has not had
independent expert review yet. Most events are located at district or region level and are marked as such.
Bangla event texts were translated with AI and have not been reviewed yet; the site says so on each one.
Report errors via GitHub issues with the event ID and a source.

## Licence

Code: MIT. Boundaries: geoBoundaries, CC BY 3.0 IGO. Basemap data: © OpenStreetMap contributors.
