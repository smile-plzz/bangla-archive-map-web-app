import { useEffect, useRef } from 'react';
import maplibregl, { type GeoJSONSource } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { INITIAL_BOUNDS, LAYER_COLORS } from '../config/theme';
import type { PlaceBucket } from '../lib/filter';
import type { Lang } from '../state/urlState';

interface Props {
  buckets: PlaceBucket[];
  selectedPlace: string | null;
  lang: Lang;
  onSelectPlace: (placeId: string | null) => void;
}

/** OpenFreeMap: free vector tiles, no API key. */
const STYLE_URL = 'https://tiles.openfreemap.org/styles/positron';
const DISTRICTS_ATTRIBUTION =
  'Districts: <a href="https://www.geoboundaries.org" target="_blank" rel="noopener">geoBoundaries</a> (BBS, OCHA ROAP; CC BY 3.0 IGO)';

function toGeoJSON(buckets: PlaceBucket[], lang: Lang): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: buckets.map((b) => ({
      type: 'Feature',
      id: b.place.id,
      geometry: { type: 'Point', coordinates: [b.place.lng, b.place.lat] },
      properties: {
        placeId: b.place.id,
        count: b.events.length,
        countLabel: lang === 'bn' ? b.events.length.toLocaleString('bn-BD') : String(b.events.length),
        color: LAYER_COLORS[b.layer],
        hollow: b.place.precision === 'region' || b.place.precision === 'country' ? 1 : 0,
        label: `${lang === 'bn' ? b.place.name.bn : b.place.name.en} · ${lang === 'bn' ? b.events.length.toLocaleString('bn-BD') : b.events.length}`,
      },
    })),
  };
}

function syncSelected(map: maplibregl.Map, placeId: string | null) {
  map.setFilter('places-selected', ['==', ['get', 'placeId'], placeId ?? '']);
}

const RADIUS: maplibregl.ExpressionSpecification = [
  'interpolate',
  ['linear'],
  ['sqrt', ['get', 'count']],
  1,
  7,
  4,
  16,
  8,
  26,
];

export function ArchiveMap({ buckets, selectedPlace, lang, onSelectPlace }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const readyRef = useRef(false);
  const latest = useRef({ buckets, lang, selectedPlace, onSelectPlace });
  latest.current = { buckets, lang, selectedPlace, onSelectPlace };

  useEffect(() => {
    if (!container.current) return;
    const map = new maplibregl.Map({
      container: container.current,
      style: STYLE_URL,
      bounds: INITIAL_BOUNDS,
      fitBoundsOptions: { padding: 24 },
      attributionControl: { compact: true },
      dragRotate: false,
      pitchWithRotate: false,
    });
    map.touchZoomRotate.disableRotation();
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    mapRef.current = map;

    map.on('load', () => {
      const { buckets: b, lang: l } = latest.current;
      // Labels stay above our layers' fills; insert districts under the first label layer.
      const firstLabel = map.getStyle().layers.find((x) => x.type === 'symbol')?.id;
      map.addSource('districts', { type: 'geojson', data: '/geo/bd-adm2.json', attribution: DISTRICTS_ATTRIBUTION });
      map.addLayer(
        {
          id: 'district-lines',
          type: 'line',
          source: 'districts',
          paint: { 'line-color': '#a8a29e', 'line-width': ['interpolate', ['linear'], ['zoom'], 5, 0.4, 9, 1.2] },
        },
        firstLabel,
      );
      map.addSource('places', { type: 'geojson', data: toGeoJSON(b, l) });
      map.addLayer({
        id: 'places-fill',
        type: 'circle',
        source: 'places',
        paint: {
          'circle-radius': RADIUS,
          'circle-color': ['get', 'color'],
          'circle-opacity': ['case', ['==', ['get', 'hollow'], 1], 0.08, 0.78],
          'circle-stroke-color': ['get', 'color'],
          'circle-stroke-width': ['case', ['==', ['get', 'hollow'], 1], 2.5, 1.5],
          'circle-stroke-opacity': 0.95,
        },
      });
      map.addLayer({
        id: 'places-selected',
        type: 'circle',
        source: 'places',
        filter: ['==', ['get', 'placeId'], ''],
        paint: {
          'circle-radius': ['+', RADIUS, 5],
          'circle-color': 'rgba(0,0,0,0)',
          'circle-stroke-color': '#1c1917',
          'circle-stroke-width': 2.5,
        },
      });
      map.addLayer({
        id: 'places-count',
        type: 'symbol',
        source: 'places',
        filter: ['>', ['get', 'count'], 1],
        layout: {
          'text-field': ['get', 'countLabel'],
          'text-size': 11,
          'text-font': ['Noto Sans Bold'],
          'text-allow-overlap': true,
          'text-ignore-placement': true,
        },
        paint: { 'text-color': ['case', ['==', ['get', 'hollow'], 1], ['get', 'color'], '#ffffff'] },
      });
      readyRef.current = true;
      syncSelected(map, latest.current.selectedPlace);
    });

    map.on('click', 'places-fill', (ev) => {
      const id = ev.features?.[0]?.properties?.placeId as string | undefined;
      if (id) latest.current.onSelectPlace(id);
    });
    map.on('mouseenter', 'places-fill', () => (map.getCanvas().style.cursor = 'pointer'));
    map.on('mouseleave', 'places-fill', () => (map.getCanvas().style.cursor = ''));

    const tip = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 12, className: 'place-tip' });
    map.on('mousemove', 'places-fill', (ev) => {
      const f = ev.features?.[0];
      if (!f) return;
      tip.setLngLat((f.geometry as GeoJSON.Point).coordinates as [number, number]).setText(String(f.properties?.label)).addTo(map);
    });
    map.on('mouseleave', 'places-fill', () => tip.remove());


    return () => {
      readyRef.current = false;
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    (map.getSource('places') as GeoJSONSource | undefined)?.setData(toGeoJSON(buckets, lang));
  }, [buckets, lang]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    syncSelected(map, selectedPlace);
  }, [selectedPlace]);

  return <div ref={container} className="absolute inset-0" aria-label="Map of events" role="region" />;
}
