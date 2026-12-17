'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type * as Leaflet from 'leaflet';
import { Crosshair, LocateFixed, MapPin } from 'lucide-react';
import {
  hasMapsCoordinates,
  type MapsCoordinates,
  type MapsPlace,
} from '@/lib/maps';
import 'leaflet/dist/leaflet.css';
import styles from './maps-canvas.module.css';

interface Props {
  fullScreen?: boolean;
  places: MapsPlace[];
  selectedId?: string;
  selectedIds?: Set<string>;
  center?: MapsCoordinates;
  radius: number;
  onSelect: (id: string) => void;
  onCenterChange: (center: MapsCoordinates) => void;
  onRadiusChange?: (radius: number) => void;
}

export function MapsCanvas({
  fullScreen,
  places,
  selectedId,
  selectedIds,
  center,
  radius,
  onSelect,
  onCenterChange,
  onRadiusChange,
}: Props) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<Leaflet.Map | null>(null);
  const library = useRef<typeof Leaflet | null>(null);
  const markers = useRef<Leaflet.LayerGroup | null>(null);
  const radiusLayer = useRef<Leaflet.Circle | null>(null);
  const lastFit = useRef('');
  const callbacks = useRef({ onSelect, onCenterChange, choosing: false });
  const [choosing, setChoosing] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const points = useMemo(
    () =>
      places.filter((place): place is MapsPlace & MapsCoordinates =>
        hasMapsCoordinates(place),
      ),
    [places],
  );
  useEffect(() => {
    callbacks.current = { onSelect, onCenterChange, choosing };
  }, [onSelect, onCenterChange, choosing]);

  useEffect(() => {
    let disposed = false;
    let resize: ResizeObserver | undefined;
    void import('leaflet')
      .then((L) => {
        if (disposed || !container.current) return;
        library.current = L;
        const instance = L.map(container.current, {
          scrollWheelZoom: false,
          zoomControl: true,
          attributionControl: true,
        }).setView([-14.2, -51.9], 4);
        map.current = instance;
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
          keepBuffer: 1,
          updateWhenIdle: true,
        }).addTo(instance);
        markers.current = L.layerGroup().addTo(instance);
        instance.on('click', (event: Leaflet.LeafletMouseEvent) => {
          if (!callbacks.current.choosing) return;
          callbacks.current.onCenterChange({
            latitude: event.latlng.lat,
            longitude: event.latlng.lng,
          });
          setChoosing(false);
        });
        if (typeof ResizeObserver !== 'undefined') {
          resize = new ResizeObserver(() =>
            instance.invalidateSize({ pan: false }),
          );
          resize.observe(container.current);
        }
        setReady(true);
      })
      .catch(() => {
        if (!disposed)
          setError(
            'Não foi possível carregar o mapa. Os resultados continuam disponíveis no painel.',
          );
      });
    return () => {
      disposed = true;
      resize?.disconnect();
      map.current?.remove();
      map.current = null;
      markers.current = null;
    };
  }, []);

  useEffect(() => {
    const L = library.current,
      instance = map.current,
      group = markers.current;
    if (!ready || !L || !instance || !group) return;
    group.clearLayers();
    for (const place of points) {
      const chosen = selectedIds?.has(place.placeId || place.id);
      const focused = selectedId === place.id;
      const marker = L.marker([place.latitude, place.longitude], {
        icon: L.divIcon({
          className:
            styles.marker +
            (focused ? ' ' + styles.markerFocused : '') +
            (chosen ? ' ' + styles.markerSelected : ''),
          html: '<svg aria-hidden="true" viewBox="0 0 28 36"><path d="M14 1C6.8 1 1 6.8 1 14c0 9 13 21 13 21s13-12 13-21C27 6.8 21.2 1 14 1Z" fill="currentColor" stroke="white" stroke-width="1.5"/><circle cx="14" cy="13" r="4" fill="white"/></svg>',
          iconSize: [28, 36],
          iconAnchor: [14, 36],
          tooltipAnchor: [0, -30],
        }),
        zIndexOffset: focused ? 1000 : chosen ? 500 : 0,
        keyboard: true,
        bubblingMouseEvents: false,
      }).addTo(group);
      const label = document.createElement('span');
      label.textContent = place.name;
      marker.bindTooltip(label, { direction: 'top' });
      marker.on('click', () => callbacks.current.onSelect(place.id));
      const element = marker.getElement();
      if (element) {
        element.setAttribute('tabindex', '0');
        element.setAttribute('role', 'button');
        element.setAttribute('aria-label', 'Ver ' + place.name);
        element.addEventListener('keydown', (event) => {
          if (
            (event as KeyboardEvent).key === 'Enter' ||
            (event as KeyboardEvent).key === ' '
          ) {
            event.preventDefault();
            callbacks.current.onSelect(place.id);
          }
        });
      }
    }
    const focus = points.find((place) => place.id === selectedId);
    if (
      focus &&
      !instance.getBounds().contains([focus.latitude, focus.longitude])
    )
      instance.panTo([focus.latitude, focus.longitude], { animate: false });
  }, [ready, points, selectedId, selectedIds]);

  useEffect(() => {
    const L = library.current,
      instance = map.current;
    if (!ready || !L || !instance) return;
    radiusLayer.current?.remove();
    radiusLayer.current = null;
    if (!hasMapsCoordinates(center)) return;
    radiusLayer.current = L.circle([center.latitude, center.longitude], {
      radius,
      color: '#2563eb',
      weight: 2,
      opacity: 0.9,
      dashArray: '6 5',
      fillColor: '#2563eb',
      fillOpacity: 0.08,
      interactive: false,
    }).addTo(instance);
  }, [ready, center, radius, points.length]);

  useEffect(() => {
    const L = library.current,
      instance = map.current;
    if (!ready || !L || !instance) return;
    const signature =
      (hasMapsCoordinates(center)
        ? center.latitude + ',' + center.longitude + ':' + radius
        : '') +
      '|' +
      points
        .map((place) => place.id + ':' + place.latitude + ',' + place.longitude)
        .join('|');
    if (signature === lastFit.current) return;
    let bounds = radiusLayer.current?.getBounds();
    if (points.length) {
      const locations = L.latLngBounds(
        points.map((place) => [place.latitude, place.longitude]),
      );
      bounds = bounds ? bounds.extend(locations) : locations;
    }
    if (bounds?.isValid()) {
      lastFit.current = signature;
      instance.invalidateSize({ pan: false });
      instance.fitBounds(bounds, {
        padding: [36, 36],
        maxZoom: 15,
        animate: false,
      });
    }
  }, [ready, center, radius, points]);

  function fit() {
    const L = library.current,
      instance = map.current;
    if (!L || !instance) return;
    let bounds = radiusLayer.current?.getBounds();
    if (points.length) {
      const locations = L.latLngBounds(
        points.map((place) => [place.latitude, place.longitude]),
      );
      bounds = bounds ? bounds.extend(locations) : locations;
    }
    if (bounds?.isValid())
      instance.fitBounds(bounds, {
        padding: [36, 36],
        maxZoom: 15,
        animate: false,
      });
  }

  return (
    <section
      className={styles.root + (fullScreen ? ' ' + styles.fullScreen : '')}
      aria-label="Mapa de estabelecimentos"
    >
      <div className={styles.toolbar}>
        <button
          type="button"
          onClick={fit}
          disabled={!ready || (!points.length && !hasMapsCoordinates(center))}
        >
          <LocateFixed size={15} aria-hidden="true" /> Enquadrar resultados
        </button>
        <button
          type="button"
          onClick={() => setChoosing((value) => !value)}
          aria-pressed={choosing}
          disabled={!ready}
        >
          <Crosshair size={15} aria-hidden="true" />{' '}
          {choosing ? 'Cancelar escolha' : 'Escolher centro no mapa'}
        </button>
        {onRadiusChange && (
          <label className={styles.radius}>
            Raio: {(radius / 1000).toLocaleString('pt-BR')} km
            <input
              aria-label="Raio no mapa em metros"
              type="range"
              min={100}
              max={50000}
              step={100}
              value={radius}
              onChange={(event) => onRadiusChange(Number(event.target.value))}
            />
          </label>
        )}
      </div>
      <output className={styles.hint}>
        {choosing
          ? 'Clique no mapa para definir o centro da próxima busca. O raio será aplicado na nova coleta.'
          : points.length +
            ' estabelecimentos com localização real. Clique em um ponto para ver o contato.'}
      </output>
      <div
        ref={container}
        className={styles.map}
        aria-label="Mapa interativo OpenStreetMap"
      />
      {!ready && (
        <output className={styles.overlay}>
          {error || 'Carregando mapa…'}
        </output>
      )}
      {places.length > points.length && (
        <p className={styles.notice}>
          <MapPin size={15} aria-hidden="true" />{' '}
          {places.length - points.length} resultados sem coordenadas válidas.
          Buscas antigas e alguns CSVs não possuem localização; esses contatos
          aparecem apenas na lista.
        </p>
      )}
    </section>
  );
}
