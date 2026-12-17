import { z } from 'zod';
import { DomainError } from '../lib/domain.ts';
import {
  hasMapsCoordinates,
  type MapsCoordinates,
  type MapsPlace,
  type MapsSearchInput,
} from '../lib/maps.ts';
import type { MapsCursor, MapsJob } from '../lib/maps-jobs.ts';
import { collectMapsPage } from './maps-direct.ts';

export const mapsLocationsSchema = z.strictObject({
  page: z.number().int().min(0).max(9).default(0),
});

export interface MapsLocationsResponse {
  job: MapsJob;
  /** Businesses located by this page, rather than the total already located. */
  matched: number;
  remaining: number;
  nextPage: number | null;
}

/** Enrich the saved snapshot; fresh contact data must never replace saved fields. */
export function mergeMapsLocations(previous: MapsPlace[], incoming: MapsPlace[]) {
  const points = new Map<string, MapsCoordinates | null>();
  for (const place of incoming) {
    if (!hasMapsCoordinates(place)) continue;
    for (const key of [place.placeId && 'placeId:' + place.placeId, place.id && 'id:' + place.id]) {
      if (!key) continue;
      const point = points.get(key);
      // Ambiguous identifiers are unsafe even when another candidate has coordinates.
      points.set(key, point === null || (point &&
        (point.latitude !== place.latitude || point.longitude !== place.longitude))
        ? null : { latitude: place.latitude, longitude: place.longitude });
    }
  }
  let matched = 0;
  const results = previous.map((place) => {
    if (hasMapsCoordinates(place)) return place;
    const byPlaceId = place.placeId ? points.get('placeId:' + place.placeId) : undefined;
    const point = byPlaceId === undefined ? points.get('id:' + place.id) : byPlaceId;
    if (!point) return place;
    // A partial coordinate may only be completed with the same observed pair.
    if ((typeof place.latitude === 'number' && Number.isFinite(place.latitude) &&
      Math.abs(place.latitude) <= 90 && place.latitude !== point.latitude) ||
      (typeof place.longitude === 'number' && Number.isFinite(place.longitude) &&
      Math.abs(place.longitude) <= 180 && place.longitude !== point.longitude)) return place;
    matched++;
    return { ...place, latitude: point.latitude, longitude: point.longitude };
  });
  return { results, matched, remaining: results.filter((place) => !hasMapsCoordinates(place)).length };
}

export async function recoverMapsLocationsPage(
  input: MapsSearchInput,
  previous: MapsPlace[],
  cursor: MapsCursor,
  page = 0,
  fetcher: typeof fetch = fetch,
) {
  mapsLocationsSchema.parse({ page });
  const pageLimit = Math.min(10, Math.max(1, Math.trunc(input.depth) || 1));
  if (page >= pageLimit)
    throw new DomainError('Página fora da profundidade desta busca.', 400);
  const remaining = previous.filter((place) => !hasMapsCoordinates(place)).length;
  if (!remaining && hasMapsCoordinates(cursor.center))
    return { results: previous, cursor, matched: 0, remaining: 0, nextPage: null, collected: false };

  // Always use the original search, not a client URL, a saved path or a geocoded center.
  const collected = await collectMapsPage(input, page * 20, '', fetcher);
  const recovered = mergeMapsLocations(previous, collected.results);
  const nextCursor = { ...cursor };
  if (!hasMapsCoordinates(nextCursor.center) && hasMapsCoordinates(collected.center))
    nextCursor.center = collected.center;
  const unfinished = recovered.remaining > 0 || !hasMapsCoordinates(nextCursor.center);
  return {
    ...recovered,
    cursor: nextCursor,
    nextPage: unfinished && collected.hasMore && page + 1 < pageLimit ? page + 1 : null,
    collected: true,
  };
}
