import {
  hasMapsCoordinates,
  mapsDistanceMeters,
  parseMapsTerms,
  type MapsCoordinates,
  type MapsPlace,
  type MapsSearchInput,
} from './maps.ts';

export type MapsJobStatus =
  | 'starting'
  | 'queued'
  | 'running'
  | 'completed'
  | 'failed';
export interface MapsProgress {
  pages: number;
  pageLimit: number;
  terms: number;
  outsideRadius: number;
  missingCoordinates: number;
  reason?: 'time-limit' | 'page-limit' | 'exhausted';
  phase?: 'query' | 'emails';
  emailIndex?: number;
  emailVisited?: number;
  emailFailed?: number;
}
export interface MapsJob extends MapsSearchInput {
  id: string;
  niche: string;
  region: string;
  depth: number;
  radius: number;
  extractEmails: boolean;
  status: MapsJobStatus;
  createdAt: string;
  updatedAt: string;
  error: string;
  results: MapsPlace[];
  center?: MapsCoordinates;
  progress?: MapsProgress;
}
export type MapsJobSummary = Omit<MapsJob, 'results'> & { resultCount: number };
export interface MapsOverview {
  configured: boolean;
  jobs: MapsJobSummary[];
}

// Versioned cursor in the existing search_path column; original input stays immutable.
export interface MapsCursor {
  version: 2;
  paths: string[];
  offsets: number[];
  exhausted: boolean[];
  nextTerm: number;
  center?: MapsCoordinates;
  outsideRadius: number;
  missingCoordinates: number;
  reason?: MapsProgress['reason'];
  owners?: Record<string, number>;
  phase?: 'query' | 'emails';
  emailIndex?: number;
  emailVisited?: number;
  emailFailed?: number;
}
export function mapsCursor(
  input: MapsSearchInput,
  saved = '',
  pages = 0,
): MapsCursor {
  const count = parseMapsTerms(input.niche).length;
  try {
    const value = JSON.parse(saved) as MapsCursor;
    if (
      value.version === 2 &&
      value.paths.length === count &&
      value.offsets.length === count &&
      value.exhausted.length === count &&
      value.paths.every((path) => typeof path === 'string') &&
      value.offsets.every(
        (offset) => Number.isInteger(offset) && offset >= 0 && offset <= 200,
      ) &&
      value.exhausted.every((exhausted) => typeof exhausted === 'boolean') &&
      Number.isInteger(value.nextTerm) &&
      value.nextTerm >= 0 &&
      value.nextTerm < count
    )
      return {
        ...value,
        outsideRadius: value.outsideRadius || 0,
        missingCoordinates: value.missingCoordinates || 0,
        center: hasMapsCoordinates(value.center) ? value.center : undefined,
      };
  } catch {
    /* Existing jobs have a plain Google search path. */
  }
  return {
    version: 2,
    paths: Array.from({ length: count }, (_, index) =>
      index === 0 && saved.startsWith('/search?') ? saved : '',
    ),
    offsets: Array.from({ length: count }, (_, index) =>
      index === 0 ? pages * 20 : 0,
    ),
    exhausted: Array.from({ length: count }, () => false),
    nextTerm: 0,
    ...(hasMapsCoordinates(input)
      ? { center: { latitude: input.latitude, longitude: input.longitude } }
      : {}),
    outsideRadius: 0,
    missingCoordinates: 0,
  };
}
export function nextMapsTerm(cursor: MapsCursor): number {
  for (let step = 0; step < cursor.paths.length; step++) {
    const index = (cursor.nextTerm + step) % cursor.paths.length;
    if (!cursor.exhausted[index]) return index;
  }
  return -1;
}
export function mapsDeadline(
  input: MapsSearchInput,
  createdAt: string,
): number {
  return Date.parse(createdAt) + (input.maxTime || 3600) * 1000;
}
export function mapsProgress(
  input: MapsSearchInput,
  cursor: MapsCursor,
  pages: number,
): MapsProgress {
  return {
    pages,
    pageLimit: Math.max(input.depth, cursor.paths.length),
    terms: cursor.paths.length,
    outsideRadius: cursor.outsideRadius,
    missingCoordinates: cursor.missingCoordinates,
    reason: cursor.reason,
    phase: cursor.phase || 'query',
    emailIndex: cursor.emailIndex || 0,
    emailVisited: cursor.emailVisited || 0,
    emailFailed: cursor.emailFailed || 0,
  };
}
export function mergeMapsResults(
  previous: MapsPlace[],
  incoming: MapsPlace[],
  cursor: MapsCursor,
  term: number,
  limit: number,
): MapsPlace[] {
  const owners = cursor.owners || (cursor.owners = {});
  const combined = new Map(previous.map((place) => [place.id, place]));
  for (const place of incoming) {
    if (!combined.has(place.id)) owners[place.id] = term;
    combined.set(place.id, place);
  }
  const groups = cursor.paths.map(() => [] as MapsPlace[]);
  for (const place of combined.values())
    (groups[owners[place.id] ?? 0] || groups[0]).push(place);
  const result: MapsPlace[] = [];
  for (
    let row = 0;
    result.length < limit && groups.some((group) => row < group.length);
    row++
  )
    for (const group of groups)
      if (group[row] && result.length < limit) result.push(group[row]);
  cursor.owners = Object.fromEntries(
    result.map((place) => [place.id, owners[place.id] ?? 0]),
  );
  return result;
}
export function filterMapsRadius(
  places: MapsPlace[],
  center: MapsCoordinates,
  radius: number,
) {
  let outsideRadius = 0,
    missingCoordinates = 0;
  const results = places.filter((place) => {
    if (!hasMapsCoordinates(place)) {
      missingCoordinates++;
      return false;
    }
    if (mapsDistanceMeters(center, place) > radius) {
      outsideRadius++;
      return false;
    }
    return true;
  });
  return { results, outsideRadius, missingCoordinates };
}

export function finishMapsQuery(
  input: MapsSearchInput,
  cursor: MapsCursor,
  resultCount: number,
): boolean {
  if (!input.extractEmails || !resultCount || cursor.reason === 'time-limit')
    return true;
  cursor.phase = 'emails';
  cursor.emailIndex = 0;
  return false;
}

export function recordMapsEmails(
  cursor: MapsCursor,
  email: {
    nextIndex: number;
    visited: number;
    failed: number;
    resultCount: number;
  },
  expired: boolean,
): boolean {
  cursor.emailIndex = email.nextIndex;
  cursor.emailVisited = (cursor.emailVisited || 0) + email.visited;
  cursor.emailFailed = (cursor.emailFailed || 0) + email.failed;
  if (expired) cursor.reason = 'time-limit';
  return expired || email.nextIndex >= email.resultCount;
}
