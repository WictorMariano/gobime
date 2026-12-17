'use client';

import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  mapsCsv,
  parseMapsCsv,
  mapsWhatsAppUrl,
  findMapsDuplicate,
  safeHttpUrl,
  mapsDirectionsUrl,
  mapsSearchSchema,
  parseMapsTerms,
  hasMapsCoordinates,
  type MapsCoordinates,
  type MapsLanguage,
  type MapsPlace,
  type MapsSearchInput,
} from '@/lib/maps';
import type { MapsJob, MapsJobSummary, MapsOverview } from '@/lib/maps-jobs';
import {
  Building2,
  Check,
  ChevronDown,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Globe,
  Info,
  LoaderCircle,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  Search,
  Map as MapIcon,
  LayoutList,
  Upload,
} from 'lucide-react';
import Link from 'next/link';
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ChangeEvent, SyntheticEvent } from 'react';
import { Badge, Btn, Field, Metric, Nothing, download } from './ui';
import { useWorkspace } from './workspace';
import styles from './maps-capture.module.css';
import { MapsCanvas } from './maps-canvas';

const STORAGE_KEY = 'gobime.maps.selected-job';
const PAGE_SIZE = 20;
const IMPORT_LIMIT = 200;
const CSV_LIMIT = 4 * 1024 * 1024;
const STATUS: Record<MapsJob['status'], { label: string; tone: string }> = {
  starting: { label: 'Iniciando', tone: 'gray' },
  queued: { label: 'Na fila', tone: 'amber' },
  running: { label: 'Coletando', tone: 'blue' },
  completed: { label: 'Concluída', tone: 'green' },
  failed: { label: 'Interrompida', tone: 'red' },
};

type LocalCsv = { name: string; createdAt: string; places: MapsPlace[] };
type Action = 'search' | 'import' | 'csv' | 'check';
type Filter = 'all' | 'phone' | 'no-site' | 'new';

class MapsApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

function active(status: MapsJob['status']) {
  return status === 'starting' || status === 'queued' || status === 'running';
}

function summary(job: MapsJob): MapsJobSummary {
  const { results, ...rest } = job;
  return { ...rest, resultCount: results.length };
}

function dateLabel(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Data indisponível'
    : date.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

function errorLabel(error: unknown) {
  if (
    error instanceof Error &&
    ['TimeoutError', 'AbortError'].includes(error.name)
  )
    return 'A operação demorou mais que o esperado. Tente novamente.';
  return error instanceof Error
    ? error.message
    : 'Não foi possível concluir. Tente novamente.';
}

async function mapsRequest<T>(
  url: string,
  signal: AbortSignal,
  init: RequestInit = {},
): Promise<T> {
  const response = await fetch(url, {
    ...init,
    cache: 'no-store',
    signal: AbortSignal.any([signal, AbortSignal.timeout(45_000)]),
  });
  const data = (await response.json()) as T & { error?: string };
  if (!response.ok) {
    const message =
      response.status === 401
        ? 'Sua sessão expirou. Entre novamente para continuar.'
        : response.status === 409
          ? (data.error || 'Já existe uma busca ativa.') +
            ' Retome pelo histórico.'
          : data.error ||
            'Não foi possível consultar o Google Maps. Tente novamente.';
    throw new MapsApiError(message, response.status);
  }
  return data;
}

function PlaceLinks({ place, paused }: { place: MapsPlace; paused?: boolean }) {
  const maps = safeHttpUrl(place.mapsUrl);
  const website = safeHttpUrl(place.website);
  const whatsapp = paused ? '' : mapsWhatsAppUrl(place.phone);
  return (
    <div className={styles.links}>
      {place.emails.length > 0 && (
        <span className={styles.emails}>{place.emails.join(' · ')}</span>
      )}
      {maps && (
        <a
          className={styles.link}
          href={maps}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={'Abrir ' + place.name + ' no Google Maps, em nova aba'}
        >
          <MapPin size={13} aria-hidden="true" />
          Maps
        </a>
      )}
      {website && (
        <a
          className={styles.link}
          href={website}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={'Abrir site de ' + place.name + ', em nova aba'}
        >
          <ExternalLink size={13} aria-hidden="true" />
          Site
        </a>
      )}
      {whatsapp && (
        <a
          className={styles.link}
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={'Abrir WhatsApp de ' + place.name + ', em nova aba'}
        >
          <MessageCircle size={13} aria-hidden="true" />
          WhatsApp
        </a>
      )}
      <a
        className={styles.link}
        href={mapsDirectionsUrl(place)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={'Traçar rota até ' + place.name + ', em nova aba'}
      >
        <MapPin size={13} aria-hidden="true" />
        Rotas
      </a>
    </div>
  );
}

export function MapsCapture({ view = 'panel' }: { view?: 'panel' | 'map' }) {
  const {
    snapshot,
    run,
    refresh,
    busy: workspaceBusy,
    captureViewMemory,
  } = useWorkspace();
  const memory = useRef(captureViewMemory.current).current;
  const uid = useId();
  const [niche, setNiche] = useState('');
  const [region, setRegion] = useState('');
  const [depth, setDepth] = useState(1);
  const [radius, setRadius] = useState(10000);
  const [language, setLanguage] = useState<MapsLanguage>('pt');
  const [maxTime, setMaxTime] = useState('');
  const [extractEmails, setExtractEmails] = useState(false);
  const [searchCenter, setSearchCenter] = useState<
    MapsCoordinates | undefined
  >();
  const [centerLat, setCenterLat] = useState('');
  const [centerLon, setCenterLon] = useState('');
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [locationAttempt, setLocationAttempt] = useState(0);
  const attemptedLocations = useRef(new Set<string>());
  const [focusedId, setFocusedId] = useState(memory?.focusedId || '');
  const [category, setCategory] = useState(memory?.category || '');
  const [minRating, setMinRating] = useState(memory?.minRating || 0);
  const [sort, setSort] = useState(memory?.sort || 'relevance');
  const [phoneOnly, setPhoneOnly] = useState(memory?.phoneOnly || false);
  const [newOnly, setNewOnly] = useState(memory?.newOnly || false);
  const [noSiteOnly, setNoSiteOnly] = useState(memory?.noSiteOnly || false);
  const [overview, setOverview] = useState<MapsOverview | null>(null);
  const [overviewVersion, setOverviewVersion] = useState(0);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [overviewError, setOverviewError] = useState('');
  const [selectedId, setSelectedId] = useState(memory?.selectedId || '');
  const [job, setJob] = useState<MapsJob | null>(null);
  const [jobLoading, setJobLoading] = useState(false);
  const [jobError, setJobError] = useState('');
  const [jobVersion, setJobVersion] = useState(0);
  const [source, setSource] = useState<'job' | 'csv'>(memory?.source || 'job');
  const [csv, setCsv] = useState<LocalCsv | null>(memory?.csv || null);
  const [action, setAction] = useState<Action | null>(null);
  const [actionError, setActionError] = useState('');
  const [success, setSuccess] = useState('');
  const [needsLogin, setNeedsLogin] = useState(false);
  const [query, setQuery] = useState(memory?.query || '');
  const [filter, setFilter] = useState<Filter>(memory?.filter || 'all');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(
    new Set(memory?.selected || []),
  );
  const fileInput = useRef<HTMLInputElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const mounted = useRef(false);
  const initialized = useRef(false);
  const actionController = useRef<AbortController | null>(null);
  const actionLocked = useRef(false);
  const selectedStatus = useRef<MapsJob['status']>('completed');
  const busy = workspaceBusy || action !== null;
  useEffect(() => {
    if (!selectedId && !csv) return;
    captureViewMemory.current = {
      source,
      selectedId,
      csv,
      selected: [...selected],
      query,
      filter,
      category,
      minRating,
      sort,
      phoneOnly,
      newOnly,
      noSiteOnly,
      focusedId,
    };
  }, [
    captureViewMemory,
    source,
    selectedId,
    csv,
    selected,
    query,
    filter,
    category,
    minRating,
    sort,
    phoneOnly,
    newOnly,
    noSiteOnly,
    focusedId,
  ]);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      actionController.current?.abort();
    };
  }, []);

  const resetSelection = useCallback(() => {
    setSelected(new Set());
    setQuery('');
    setFilter('all');
    setCategory('');
    setSort('relevance');
    setMinRating(0);
    setPhoneOnly(false);
    setNewOnly(false);
    setNoSiteOnly(false);
    setFocusedId('');
    setPage(1);
    setActionError('');
    setSuccess('');
  }, []);

  const selectJob = useCallback(
    (item: MapsJobSummary, value?: MapsJob) => {
      initialized.current = true;
      selectedStatus.current = item.status;
      setSelectedId(item.id);
      setSource('job');
      setJob(value || null);
      setJobError('');
      setNiche(item.niche);
      setRegion(item.region);
      setDepth([1, 3, 5, 6, 10].includes(item.depth) ? item.depth : 1);
      setRadius(item.radius || 10000);
      setLanguage(item.language || 'pt');
      setExtractEmails(item.extractEmails);
      setMaxTime(item.maxTime ? String(item.maxTime) : '');
      const center =
        item.latitude !== undefined && item.longitude !== undefined
          ? { latitude: item.latitude, longitude: item.longitude }
          : undefined;
      setSearchCenter(center);
      setCenterLat(center ? String(center.latitude) : '');
      setCenterLon(center ? String(center.longitude) : '');
      resetSelection();
      const remembered = captureViewMemory.current;
      if (remembered?.source === 'job' && remembered.selectedId === item.id) {
        setSelected(new Set(remembered.selected));
        setQuery(remembered.query);
        setFilter(remembered.filter);
        setCategory(remembered.category);
        setMinRating(remembered.minRating);
        setSort(remembered.sort);
        setPhoneOnly(remembered.phoneOnly);
        setNewOnly(remembered.newOnly);
        setNoSiteOnly(remembered.noSiteOnly);
        setFocusedId(remembered.focusedId);
      }
      setJobVersion((version) => version + 1);
      try {
        localStorage.setItem(STORAGE_KEY, item.id);
      } catch {
        /* Storage is optional. */
      }
    },
    [resetSelection, captureViewMemory],
  );

  const updateHistory = useCallback((value: MapsJob) => {
    setOverview((previous) =>
      previous
        ? {
            ...previous,
            jobs: (previous.jobs.some((item) => item.id === value.id)
              ? previous.jobs.map((item) =>
                  item.id === value.id ? summary(value) : item,
                )
              : [summary(value), ...previous.jobs]
            ).slice(0, 20),
          }
        : previous,
    );
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let disposed = false;
    async function load() {
      setOverviewLoading(true);
      setOverviewError('');
      try {
        const value = await mapsRequest<MapsOverview>(
          '/api/maps',
          controller.signal,
        );
        if (disposed) return;
        setOverview({ ...value, jobs: value.jobs.slice(0, 20) });
        setNeedsLogin(false);
        if (!initialized.current) {
          if (
            memory?.source === 'csv' &&
            memory.csv &&
            !new URLSearchParams(window.location.search).get('busca')
          ) {
            initialized.current = true;
            return;
          }
          let saved = '';
          try {
            saved = localStorage.getItem(STORAGE_KEY) || '';
          } catch {
            /* Optional preference. */
          }
          const initial =
            value.jobs.find(
              (item) =>
                item.id ===
                new URLSearchParams(window.location.search).get('busca'),
            ) ||
            value.jobs.find((item) => item.id === saved) ||
            value.jobs.find((item) => active(item.status)) ||
            value.jobs[0];
          if (initial) selectJob(initial);
          initialized.current = true;
        }
      } catch (error) {
        if (!disposed && !controller.signal.aborted) {
          setOverviewError(errorLabel(error));
          if (error instanceof MapsApiError && error.status === 401)
            setNeedsLogin(true);
        }
      } finally {
        if (!disposed) setOverviewLoading(false);
      }
    }
    void load();
    return () => {
      disposed = true;
      controller.abort();
    };
  }, [overviewVersion, selectJob]);

  useEffect(() => {
    if (!selectedId || source !== 'job' || busy) return;
    let disposed = false;
    let inFlight = false;
    let shouldPoll = active(selectedStatus.current);
    let first = true;
    let controller: AbortController | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    async function load(advance: boolean) {
      if (disposed || document.hidden || inFlight) return;
      inFlight = true;
      controller = new AbortController();
      const requestController = controller;
      if (first) {
        setJobLoading(true);
        first = false;
      }
      try {
        const { job: value } = await mapsRequest<{ job: MapsJob }>(
          '/api/maps/' + encodeURIComponent(selectedId),
          requestController.signal,
          { method: advance ? 'POST' : 'GET' },
        );
        if (disposed) return;
        setJob(value);
        selectedStatus.current = value.status;
        shouldPoll = active(value.status);
        setJobError('');
        setNeedsLogin(false);
        updateHistory(value);
      } catch (error) {
        if (!disposed && !requestController.signal.aborted) {
          setJobError(errorLabel(error));
          if (
            error instanceof MapsApiError &&
            [401, 404].includes(error.status)
          )
            shouldPoll = false;
          if (error instanceof MapsApiError && error.status === 401)
            setNeedsLogin(true);
        }
      } finally {
        inFlight = false;
        if (!disposed) {
          setJobLoading(false);
          if (shouldPoll && !document.hidden)
            timer = setTimeout(() => void load(true), 8_000);
        }
      }
    }
    function visibility() {
      clearTimeout(timer);
      if (document.hidden) controller?.abort();
      else if (first || shouldPoll) void load(!first);
    }
    void load(false);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      disposed = true;
      clearTimeout(timer);
      controller?.abort();
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [selectedId, source, busy, jobVersion, updateHistory]);

  const currentJob = source === 'job' && job?.id === selectedId ? job : null;
  useEffect(() => {
    setLocationError('');
    setLocating(false);
    if (
      view !== 'map' ||
      !job ||
      job.id !== selectedId ||
      active(job.status) ||
      !job.results.length ||
      (hasMapsCoordinates(job.center) &&
        job.results.every(hasMapsCoordinates)) ||
      attemptedLocations.current.has(job.id)
    )
      return;
    attemptedLocations.current.add(job.id);
    const controller = new AbortController();
    let disposed = false;
    setLocating(true);
    void (async () => {
      try {
        let page: number | null = 0;
        for (let step = 0; page !== null && step < 10; step++) {
          const value: {
            job: MapsJob;
            remaining: number;
            nextPage: number | null;
          } = await mapsRequest(
            '/api/maps/' + encodeURIComponent(job.id) + '/locations',
            controller.signal,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ page }),
            },
          );
          if (disposed) return;
          setJob(value.job);
          updateHistory(value.job);
          page = value.nextPage;
        }
      } catch (error) {
        if (!disposed && !controller.signal.aborted)
          setLocationError(errorLabel(error));
      } finally {
        if (!disposed) setLocating(false);
      }
    })();
    return () => {
      disposed = true;
      controller.abort();
      setLocating(false);
    };
    // Recovery runs once per selected saved search; individual updates keep the same request alive.
  }, [view, selectedId, job?.id, job?.status, locationAttempt, updateHistory]);
  const places = source === 'csv' ? csv?.places : currentJob?.results;
  const records = useMemo(() => {
    const seen = new Set<string>();
    return (places || []).flatMap((place) => {
      const key = place.placeId || place.id;
      if (seen.has(key)) return [];
      seen.add(key);
      return [
        {
          key,
          place,
          duplicate: findMapsDuplicate(place, snapshot?.state.companies || []),
        },
      ];
    });
  }, [places, snapshot]);
  const filtered = useMemo(() => {
    const text = query.trim().toLocaleLowerCase('pt-BR');
    return records.filter(
      ({ place, duplicate }) =>
        (!category || place.category === category) &&
        (!minRating || (place.rating !== null && place.rating >= minRating)) &&
        (!phoneOnly || !!place.phone) &&
        (!newOnly || !duplicate) &&
        (!noSiteOnly || !place.website) &&
        (filter === 'all' ||
          (filter === 'phone' && !!place.phone) ||
          (filter === 'no-site' && !place.website) ||
          (filter === 'new' && !duplicate)) &&
        (!text ||
          [
            place.name,
            place.address,
            place.category,
            place.phone,
            place.website,
            ...place.emails,
          ]
            .join(' ')
            .toLocaleLowerCase('pt-BR')
            .includes(text)),
    );
  }, [
    records,
    filter,
    query,
    category,
    minRating,
    phoneOnly,
    newOnly,
    noSiteOnly,
  ]);
  const categories = useMemo(
    () =>
      [
        ...new Set(records.map((item) => item.place.category).filter(Boolean)),
      ].sort(),
    [records],
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const ordered = useMemo(
    () =>
      [...filtered].sort((a, b) => {
        if (sort === 'rating')
          return (
            (b.place.rating ?? -1) - (a.place.rating ?? -1) ||
            b.place.reviews - a.place.reviews
          );
        if (sort === 'reviews') return b.place.reviews - a.place.reviews;
        if (sort === 'name')
          return a.place.name.localeCompare(b.place.name, 'pt-BR');
        return 0;
      }),
    [filtered, sort],
  );
  const visible =
    view === 'map'
      ? ordered
      : ordered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const eligible = visible.filter((item) => !item.duplicate);
  const selectedRows = records.filter(
    (item) => selected.has(item.key) && !item.duplicate,
  );
  const selectedOnPage = eligible.filter((item) =>
    selected.has(item.key),
  ).length;
  const allVisibleSelected =
    eligible.length > 0 && selectedOnPage === eligible.length;
  const exportRows = selectedRows.length ? selectedRows : ordered;
  const hasSource = source === 'csv' ? !!csv : !!currentJob;
  const lockHistory = busy || jobLoading;

  function begin(value: Action) {
    if (actionLocked.current || workspaceBusy) return null;
    actionLocked.current = true;
    const controller = new AbortController();
    actionController.current = controller;
    setAction(value);
    setActionError('');
    setSuccess('');
    return controller;
  }

  function finish(controller: AbortController) {
    if (actionController.current !== controller) return;
    actionLocked.current = false;
    if (mounted.current) setAction(null);
  }

  function fail(error: unknown) {
    setActionError(errorLabel(error));
    if (error instanceof MapsApiError && error.status === 401)
      setNeedsLogin(true);
  }

  async function search(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!!centerLat.trim() !== !!centerLon.trim()) {
      setActionError(
        'Informe latitude e longitude juntas ou use o centro da região.',
      );
      return;
    }
    if (niche.trim().length < 2 || region.trim().length < 2) {
      setActionError(
        'Informe um nicho e uma região com pelo menos dois caracteres.',
      );
      return;
    }
    const controller = begin('search');
    if (!controller) return;
    const candidate = mapsSearchSchema.safeParse({
      niche: niche.trim(),
      region: region.trim(),
      depth,
      radius,
      language,
      extractEmails,
      ...(maxTime ? { maxTime: Number(maxTime) } : {}),
      ...searchCenter,
    });
    if (!candidate.success) {
      setActionError(
        candidate.error.issues[0]?.message || 'Revise as opções da busca.',
      );
      finish(controller);
      return;
    }
    const input: MapsSearchInput & { id: string } = {
      id: crypto.randomUUID(),
      ...candidate.data,
    };
    try {
      const { job: value } = await mapsRequest<{ job: MapsJob }>(
        '/api/maps',
        controller.signal,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        },
      );
      if (!mounted.current) return;
      updateHistory(value);
      selectJob(summary(value), value);
      setSuccess(
        'Busca iniciada. Os resultados aparecerão aqui conforme forem encontrados.',
      );
      setOverviewVersion((version) => version + 1);
    } catch (error) {
      if (mounted.current && !controller.signal.aborted) {
        fail(error);
        if (error instanceof MapsApiError && error.status === 409)
          setOverviewVersion((version) => version + 1);
      }
    } finally {
      finish(controller);
    }
  }

  async function checkConnection() {
    const controller = begin('check');
    if (!controller) return;
    try {
      const value = await mapsRequest<{ ok: boolean }>(
        '/api/maps/check',
        controller.signal,
        { method: 'POST' },
      );
      if (!value.ok)
        throw new Error(
          'Não foi possível confirmar a conexão. Tente novamente.',
        );
      if (mounted.current)
        setSuccess(
          'Conexão verificada. A disponibilidade do Google Maps pode variar entre buscas.',
        );
    } catch (error) {
      if (mounted.current && !controller.signal.aborted) fail(error);
    } finally {
      finish(controller);
    }
  }

  async function loadCsv(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;
    if (file.size > CSV_LIMIT || !/\.csv$/i.test(file.name)) {
      setActionError('Escolha um arquivo CSV de até 4 MB.');
      return;
    }
    const controller = begin('csv');
    if (!controller) return;
    try {
      const values = parseMapsCsv(await file.text());
      if (!values.length)
        throw new Error(
          'O arquivo não contém empresas. Confira o cabeçalho e os registros do CSV.',
        );
      if (!mounted.current || controller.signal.aborted) return;
      initialized.current = true;
      setCsv({
        name: file.name,
        createdAt: new Date().toISOString(),
        places: values,
      });
      setSource('csv');
      setJobError('');
      resetSelection();
      setSuccess(
        'Arquivo carregado localmente. Selecione os contatos para importar ao CRM.',
      );
    } catch (error) {
      if (mounted.current && !controller.signal.aborted) fail(error);
    } finally {
      finish(controller);
    }
  }

  function toggle(key: string, checked: boolean) {
    if (busy) return;
    if (checked && selectedRows.length >= IMPORT_LIMIT) {
      setActionError(
        'Selecione até 200 leads por importação. Importe este lote antes de continuar.',
      );
      return;
    }
    setSelected((previous) => {
      const next = new Set(previous);
      if (checked) next.add(key);
      else next.delete(key);
      return next;
    });
    setActionError('');
  }

  function toggleVisible(checked: boolean) {
    if (busy) return;
    const next = new Set(selectedRows.map((item) => item.key));
    for (const item of eligible) {
      if (checked) next.add(item.key);
      else next.delete(item.key);
    }
    if (next.size > IMPORT_LIMIT) {
      setActionError(
        'Esta seleção ultrapassa 200 leads. Importe o lote atual ou reduza a seleção.',
      );
      return;
    }
    setSelected(next);
    setActionError('');
  }

  async function importSelected() {
    if (!selectedRows.length || selectedRows.length > IMPORT_LIMIT || !snapshot)
      return;
    const importNiche = currentJob?.niche || niche.trim();
    const importRegion = currentJob?.region || region.trim();
    if (importNiche.length < 2 || importRegion.length < 2) {
      setActionError(
        'Preencha nicho e região acima para identificar os contatos deste CSV.',
      );
      form.current?.reportValidity();
      return;
    }
    const controller = begin('import');
    if (!controller) return;
    try {
      const ok = await run(
        'maps.import',
        {
          places: selectedRows.map((item) => item.place),
          niche: parseMapsTerms(importNiche).length > 1 ? '' : importNiche,
          region: importRegion,
        },
        'Leads importados para o CRM.',
      );
      if (!mounted.current) return;
      if (!ok)
        throw new Error(
          'Não foi possível importar este lote. A seleção foi mantida para tentar novamente.',
        );
      await refresh();
      if (!mounted.current) return;
      setSelected(new Set());
      setSuccess('Importação concluída. Confira os contatos em Leads.');
    } catch (error) {
      if (mounted.current) fail(error);
    } finally {
      finish(controller);
    }
  }

  function exportCsv() {
    try {
      const name = (currentJob?.niche || niche || 'captacao')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/gi, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 60);
      download(
        `gobime-maps-${name}-${new Date().toISOString().slice(0, 10)}.csv`,
        mapsCsv(exportRows.map((item) => item.place)),
      );
      setSuccess('CSV exportado com ' + exportRows.length + ' contatos.');
      setActionError('');
    } catch (error) {
      fail(error);
    }
  }

  function badges(item: (typeof records)[number]) {
    return (
      <div className={styles.badges}>
        {item.duplicate && <Badge tone="gray">Já no CRM</Badge>}
        {item.duplicate?.optOut && <Badge tone="red">Não contatar</Badge>}
        {!item.place.website && <Badge tone="amber">Sem site</Badge>}
      </div>
    );
  }

  function placeDescription(place: MapsPlace) {
    return (
      <>
        <p className={styles.placeMeta}>
          {[place.category, place.address].filter(Boolean).join(' · ') ||
            'Endereço não informado'}
        </p>
        {place.rating !== null && (
          <p className={styles.placeMeta}>
            Nota{' '}
            {place.rating.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}{' '}
            · {place.reviews.toLocaleString('pt-BR')}{' '}
            {place.reviews === 1 ? 'avaliação' : 'avaliações'}
          </p>
        )}
      </>
    );
  }

  function selectControl(
    item: (typeof records)[number],
    view: 'table' | 'card',
  ) {
    const id = uid + '-' + view + '-' + encodeURIComponent(item.key);
    return (
      <div className={styles.checkTarget}>
        <Checkbox
          id={id}
          checked={!item.duplicate && selected.has(item.key)}
          disabled={
            busy ||
            !!item.duplicate ||
            (!selected.has(item.key) && selectedRows.length >= IMPORT_LIMIT)
          }
          onCheckedChange={(checked) => toggle(item.key, checked)}
          aria-label={
            (item.duplicate ? 'Já no CRM: ' : 'Selecionar ') + item.place.name
          }
          aria-labelledby={id + '-label'}
        />
        <label htmlFor={id} id={id + '-label'} className="sr-only">
          {(item.duplicate ? 'Já no CRM: ' : 'Selecionar ') + item.place.name}
        </label>
      </div>
    );
  }

  function chooseCenter(center: MapsCoordinates) {
    setSearchCenter(center);
    setCenterLat(center.latitude.toFixed(6));
    setCenterLon(center.longitude.toFixed(6));
  }
  function focusPlace(id: string) {
    setFocusedId(id);
    const index = ordered.findIndex((item) => item.place.id === id);
    if (index >= 0) setPage(Math.floor(index / PAGE_SIZE) + 1);
  }
  const mapView = (
    <MapsCanvas
      fullScreen={view === 'map'}
      places={filtered.map((item) => item.place)}
      selectedId={focusedId}
      selectedIds={selected}
      center={searchCenter || currentJob?.center}
      radius={radius}
      onSelect={focusPlace}
      onCenterChange={chooseCenter}
      onRadiusChange={setRadius}
    />
  );
  useEffect(() => {
    if (!focusedId) return;
    const item = records.find((value) => value.place.id === focusedId);
    if (item)
      document
        .getElementById(uid + '-map-place-' + encodeURIComponent(item.key))
        ?.scrollIntoView?.({ block: 'nearest', behavior: 'auto' });
  }, [focusedId, currentPage, records, uid]);

  const modeControl = (
    <div>
      <label className={styles.filterLabel} htmlFor={uid + '-filter'}>
        Mostrar
      </label>
      <select
        id={uid + '-filter'}
        className={styles.nativeSelect}
        value={filter}
        onChange={(event) => {
          setFilter(event.target.value as Filter);
          setPage(1);
        }}
      >
        <option value="all">Todos</option>
        <option value="phone">Com telefone</option>
        <option value="no-site">Sem site</option>
        <option value="new">Novos no CRM</option>
      </select>
    </div>
  );
  const ratingControl = (
    <div>
      <label className={styles.filterLabel} htmlFor={uid + '-rating'}>
        Nota mínima
      </label>
      <select
        className={styles.nativeSelect}
        id={uid + '-rating'}
        value={minRating}
        onChange={(event) => {
          setMinRating(Number(event.target.value));
          setPage(1);
        }}
      >
        <option value={0}>Qualquer nota</option>
        <option value={3}>3 ou mais</option>
        <option value={4}>4 ou mais</option>
        <option value={4.5}>4,5 ou mais</option>
      </select>
    </div>
  );
  const sortControl = (
    <label>
      Ordenar
      <select
        className={styles.nativeSelect}
        aria-label="Ordenar resultados"
        value={sort}
        onChange={(event) => {
          setSort(event.target.value);
          setPage(1);
        }}
      >
        <option value="relevance">Ordem da busca</option>
        <option value="rating">Maior nota</option>
        <option value="reviews">Mais avaliações</option>
        <option value="name">Nome A–Z</option>
      </select>
    </label>
  );
  const resultFilters = (
    <fieldset className={'filter-bar ' + styles.filters} disabled={busy}>
      <legend className="sr-only">Filtros dos resultados</legend>
      <Field
        label="Buscar nos resultados"
        type="search"
        value={query}
        onChange={(value) => {
          setQuery(value);
          setPage(1);
        }}
        placeholder="Nome, endereço ou telefone…"
      />
      {view === 'panel' && modeControl}
      <div>
        <label className={styles.filterLabel} htmlFor={uid + '-category'}>
          Categoria
        </label>
        <select
          className={styles.nativeSelect}
          id={uid + '-category'}
          value={category}
          onChange={(event) => {
            setCategory(event.target.value);
            setPage(1);
          }}
        >
          <option value="">Todas as categorias</option>
          {categories.map((value) => (
            <option value={value} key={value}>
              {value}
            </option>
          ))}
        </select>
      </div>
      {view === 'panel' && ratingControl}
      <div className={styles.quickFilters}>
        {view === 'panel' && sortControl}
        <label>
          <input
            type="checkbox"
            checked={newOnly}
            onChange={(event) => {
              setNewOnly(event.target.checked);
              setPage(1);
            }}
          />
          {view === 'map' ? 'Novos no CRM' : 'Sem duplicados no CRM'}
        </label>
        <label>
          <input
            type="checkbox"
            checked={phoneOnly}
            onChange={(event) => {
              setPhoneOnly(event.target.checked);
              setPage(1);
            }}
          />
          Com telefone
        </label>
        <label>
          <input
            type="checkbox"
            checked={noSiteOnly}
            onChange={(event) => {
              setNoSiteOnly(event.target.checked);
              setPage(1);
            }}
          />
          Sem site
        </label>
      </div>
      {view === 'map' && (
        <details className={styles.mapAdvanced}>
          <summary>
            Mais filtros
            {filter !== 'all' || minRating > 0 || sort !== 'relevance'
              ? ' · ativos'
              : ''}
          </summary>
          <div>
            {modeControl}
            {ratingControl}
            {sortControl}
          </div>
        </details>
      )}
    </fieldset>
  );
  const resultSelection = (
    <div className={styles.selectionBar}>
      <div className={styles.selectAll}>
        <Checkbox
          id={uid + '-select-visible'}
          checked={allVisibleSelected}
          indeterminate={selectedOnPage > 0 && !allVisibleSelected}
          onCheckedChange={toggleVisible}
          disabled={busy || !eligible.length}
          aria-label="Selecionar todos os resultados visíveis que ainda não estão no CRM"
          aria-labelledby={uid + '-select-visible-label'}
        />
        <label
          htmlFor={uid + '-select-visible'}
          id={uid + '-select-visible-label'}
        >
          Selecionar visíveis ({eligible.length})
        </label>
      </div>
      <div className={styles.selectionInfo}>
        <strong>{selectedRows.length} selecionados</strong>
        {selectedRows.length > selectedOnPage && (
          <span>
            ({selectedRows.length - selectedOnPage} fora desta página)
          </span>
        )}
        {selectedRows.length > 0 && (
          <Btn
            type="button"
            small
            disabled={busy}
            onClick={() => setSelected(new Set())}
          >
            Limpar
          </Btn>
        )}
        <Btn
          type="button"
          kind="primary"
          className={styles.action}
          disabled={busy || !snapshot || !selectedRows.length}
          onClick={() => void importSelected()}
        >
          {action === 'import' ? (
            <LoaderCircle
              size={15}
              className={styles.spin}
              aria-hidden="true"
            />
          ) : (
            <Upload size={15} aria-hidden="true" />
          )}
          {action === 'import'
            ? 'Importando…'
            : `Importar ${selectedRows.length || ''} leads`}
        </Btn>
      </div>
    </div>
  );
  const resultCards = (
    <div
      className={
        styles.mobileResults + (view === 'map' ? ' ' + styles.mapCards : '')
      }
    >
      {visible.map((item) => (
        <article
          className={
            'panel ' +
            styles.resultCard +
            (focusedId === item.place.id ? ' ' + styles.focusedCard : '') +
            (selected.has(item.key) && !item.duplicate
              ? ' ' + styles.selectedRow
              : '')
          }
          key={item.key}
          id={uid + '-map-place-' + encodeURIComponent(item.key)}
        >
          <div className={styles.cardHeading}>
            <div>
              <h3 className={styles.placeName}>
                <button
                  type="button"
                  className={styles.placeFocus}
                  aria-pressed={focusedId === item.place.id}
                  onClick={() => focusPlace(item.place.id)}
                >
                  {item.place.name}
                </button>
              </h3>
              {placeDescription(item.place)}
              {badges(item)}
            </div>
            {selectControl(item, 'card')}
          </div>
          <div className={styles.cardContact}>
            <span className={styles.placePhone}>
              {item.place.phone
                ? (item.place.phone.startsWith('+') ? '' : '+') +
                  item.place.phone
                : 'Telefone não informado'}
            </span>
            <PlaceLinks place={item.place} paused={item.duplicate?.optOut} />
          </div>
        </article>
      ))}
    </div>
  );
  const searchQuery =
    source === 'job' && selectedId
      ? '?busca=' + encodeURIComponent(selectedId)
      : '';
  const viewNavigation = (
    <nav className={styles.viewSwitch} aria-label="Visualização da captação">
      <Link
        className="btn"
        href={'/crm/captacao' + searchQuery}
        aria-current={view === 'panel' ? 'page' : undefined}
      >
        <LayoutList size={16} aria-hidden="true" /> Painel
      </Link>
      <Link
        className="btn"
        href={'/crm/captacao-mapa' + searchQuery}
        aria-current={view === 'map' ? 'page' : undefined}
      >
        <MapIcon size={16} aria-hidden="true" /> Mapa
      </Link>
    </nav>
  );
  function retryLocations() {
    attemptedLocations.current.delete(selectedId);
    setLocationAttempt((value) => value + 1);
  }
  if (view === 'map')
    return (
      <div
        className={styles.capture + ' ' + styles.mapWorkspace}
        data-view="map"
      >
        <aside
          className={styles.mapSidebar}
          aria-label="Estabelecimentos no mapa"
        >
          <header className={styles.mapSideHeader}>
            {viewNavigation}
            <h1>
              {currentJob?.niche ||
                (csv ? csv.name : 'Mapa de estabelecimentos')}
            </h1>
            <p className={styles.mapRegion}>
              {currentJob?.region ||
                'Selecione uma busca para explorar os resultados.'}
            </p>
            <details className={styles.mapSearchChooser}>
              <summary>
                Buscas <ChevronDown size={13} aria-hidden="true" />
              </summary>{' '}
              <label className="sr-only" htmlFor={uid + '-map-job'}>
                Busca no mapa
              </label>
              <select
                id={uid + '-map-job'}
                className={styles.nativeSelect}
                value={source === 'job' ? selectedId : ''}
                onChange={(event) => {
                  const item = overview?.jobs.find(
                    (item) => item.id === event.target.value,
                  );
                  if (item) selectJob(item);
                }}
                disabled={lockHistory || !overview?.jobs.length}
              >
                <option value="" disabled>
                  Escolher busca salva
                </option>
                {overview?.jobs.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.niche} · {item.region}
                  </option>
                ))}
              </select>
            </details>
            <div className={styles.mapSummary}>
              <span>
                {filtered.length} de {records.length} estabelecimentos
              </span>
              {currentJob && (
                <Badge tone={STATUS[currentJob.status].tone}>
                  {STATUS[currentJob.status].label}
                </Badge>
              )}
              <Link href="/crm/captacao">Nova busca</Link>
            </div>
          </header>
          {hasSource && (
            <div className={styles.mapFilters}>{resultFilters}</div>
          )}
          <div className={styles.mapList}>
            {overviewError && (
              <p className={styles.error} role="alert">
                {overviewError}
              </p>
            )}
            {jobError && (
              <p className={styles.error} role="alert">
                {jobError}
              </p>
            )}
            {actionError && (
              <p className={styles.error} role="alert">
                {actionError}
              </p>
            )}
            {success && <output className={styles.success}>{success}</output>}
            {needsLogin && (
              <Link href="/login">Entrar novamente para continuar.</Link>
            )}
            {jobLoading && (
              <output className={styles.hint}>Carregando busca…</output>
            )}
            {hasSource && filtered.length
              ? resultCards
              : !jobLoading && (
                  <Nothing
                    title={
                      hasSource
                        ? 'Nenhuma empresa neste filtro.'
                        : 'Escolha uma busca.'
                    }
                    description={
                      hasSource
                        ? 'Ajuste os filtros para mostrar os estabelecimentos.'
                        : 'Crie uma busca no Painel de captação ou selecione uma busca salva acima.'
                    }
                  />
                )}
          </div>
          {hasSource && (
            <footer className={styles.mapListFooter}>
              {resultSelection}
              <Btn
                small
                disabled={busy || !exportRows.length}
                onClick={exportCsv}
              >
                <Download size={14} aria-hidden="true" /> Exportar CSV (
                {exportRows.length})
              </Btn>
            </footer>
          )}
        </aside>
        <section
          className={styles.mapStage}
          aria-label="Área geográfica da busca"
        >
          {mapView}
          {(locating ||
            locationError ||
            (currentJob && active(currentJob.status))) && (
            <div className={styles.mapFeedback}>
              {locating && (
                <output>
                  <LoaderCircle
                    size={16}
                    className={styles.spin}
                    aria-hidden="true"
                  />{' '}
                  Atualizando localizações da busca salva…
                </output>
              )}
              {locationError && (
                <>
                  <p role="alert">{locationError}</p>
                  <Btn small onClick={retryLocations}>
                    Tentar localizar novamente
                  </Btn>
                </>
              )}
              {currentJob && active(currentJob.status) && (
                <output>
                  A coleta está em andamento. Os estabelecimentos aparecem
                  conforme são encontrados.
                </output>
              )}
            </div>
          )}
          {!locating &&
            !locationError &&
            currentJob?.results.some((place) => !hasMapsCoordinates(place)) && (
              <div className={styles.mapRecovery}>
                <p>
                  Alguns estabelecimentos ainda não possuem localização no mapa.
                </p>
                <Btn small onClick={retryLocations}>
                  Atualizar localizações
                </Btn>
              </div>
            )}
        </section>
      </div>
    );
  return (
    <div className={styles.capture} data-view="panel">
      <div className={styles.panelNavigation}>
        {viewNavigation}
        <p>
          Organize as buscas e os contatos. Abra o Mapa para explorar a região.
        </p>
      </div>
      <section
        className={'panel ' + styles.searchPanel}
        aria-labelledby={uid + '-search'}
      >
        <div className={styles.sectionHeader}>
          <div>
            <h2 id={uid + '-search'}>Buscar empresas</h2>
            <p className={styles.subtitle}>
              Encontre negócios no Google Maps e traga os contatos para o CRM.
            </p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Btn
                  type="button"
                  className={styles.action}
                  disabled={lockHistory}
                />
              }
              aria-label="Mais opções de captação"
            >
              Mais opções <ChevronDown size={14} aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className={styles.menu}>
              <DropdownMenuItem
                className={styles.menuItem}
                disabled={lockHistory}
                onClick={() => fileInput.current?.click()}
              >
                <FileSpreadsheet size={15} aria-hidden="true" />
                Carregar CSV local
              </DropdownMenuItem>
              <DropdownMenuItem
                className={styles.menuItem}
                disabled={lockHistory}
                onClick={() => void checkConnection()}
              >
                <RefreshCw size={15} aria-hidden="true" />
                Testar conexão
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <input
            ref={fileInput}
            type="file"
            accept=".csv,text/csv"
            hidden
            aria-label="Carregar CSV local de até 4 MB"
            onChange={(event) => void loadCsv(event)}
            disabled={busy}
          />
        </div>
        <form
          ref={form}
          className={styles.searchForm}
          onSubmit={(event) => void search(event)}
        >
          <fieldset className={styles.searchFields} disabled={busy}>
            <legend className="sr-only">
              Nicho, região e quantidade máxima de empresas
            </legend>
            <Field
              label="Nicho"
              value={niche}
              onChange={setNiche}
              required
              minLength={2}
              maxLength={508}
              placeholder="Ex.: barbearias, salões, clínicas"
              autoComplete="off"
            />
            <Field
              label="Região"
              value={region}
              onChange={setRegion}
              required
              minLength={2}
              maxLength={160}
              placeholder="Ex.: Campinas, SP"
              autoComplete="off"
            />
            <div className="form-field">
              <label htmlFor={uid + '-depth'}>Quantidade máxima</label>
              <select
                id={uid + '-depth'}
                className={styles.nativeSelect}
                value={depth}
                onChange={(event) => setDepth(Number(event.target.value))}
              >
                <option value={1}>20 empresas</option>
                <option value={3}>60 empresas</option>
                <option value={6}>120 empresas</option>
                <option value={10}>200 empresas</option>
                {depth === 5 && (
                  <option value={5}>100 empresas (busca anterior)</option>
                )}
              </select>
            </div>
            <Btn
              type="submit"
              kind="primary"
              className={styles.action}
              disabled={busy || overviewLoading || needsLogin}
            >
              {action === 'search' ? (
                <LoaderCircle
                  size={16}
                  className={styles.spin}
                  aria-hidden="true"
                />
              ) : (
                <Search size={16} aria-hidden="true" />
              )}
              {action === 'search'
                ? 'Iniciando busca…'
                : 'Buscar no Google Maps'}
            </Btn>
          </fieldset>
          <p className={styles.hint}>
            Até 5 termos separados por vírgulas. Os resultados são distribuídos
            entre os termos; até 10 páginas por busca.
          </p>
          <details className={styles.options}>
            <summary>Opções da busca e área no mapa</summary>
            <fieldset className={styles.advancedFields} disabled={busy}>
              <legend className="sr-only">Idioma, raio e duração</legend>
              <div className="form-field">
                <label htmlFor={uid + '-language'}>Idioma</label>
                <select
                  id={uid + '-language'}
                  className={styles.nativeSelect}
                  value={language}
                  onChange={(event) =>
                    setLanguage(event.target.value as MapsLanguage)
                  }
                >
                  <option value="pt">Português</option>
                  <option value="en">English</option>
                  <option value="es">Español</option>
                </select>
              </div>
              <div className="form-field">
                <label htmlFor={uid + '-radius'}>
                  Raio da busca: {(radius / 1000).toLocaleString('pt-BR')} km
                </label>
                <input
                  id={uid + '-radius'}
                  type="range"
                  min={100}
                  max={50000}
                  step={100}
                  value={radius}
                  onChange={(event) => setRadius(Number(event.target.value))}
                />
              </div>
              <div className="form-field">
                <label htmlFor={uid + '-time'}>Limite de tempo</label>
                <select
                  id={uid + '-time'}
                  className={styles.nativeSelect}
                  value={maxTime}
                  onChange={(event) => setMaxTime(event.target.value)}
                >
                  <option value="">Sem limite adicional</option>
                  <option value="30">30 segundos</option>
                  <option value="60">1 minuto</option>
                  <option value="180">3 minutos</option>
                  <option value="300">5 minutos</option>
                  <option value="600">10 minutos</option>
                </select>
              </div>
              <Field
                label="Latitude do centro (opcional)"
                type="number"
                step="any"
                min={-90}
                max={90}
                value={centerLat}
                onChange={(value) => {
                  setCenterLat(value);
                  if (value !== '' && centerLon !== '')
                    setSearchCenter({
                      latitude: Number(value),
                      longitude: Number(centerLon),
                    });
                  else setSearchCenter(undefined);
                }}
              />
              <Field
                label="Longitude do centro (opcional)"
                type="number"
                step="any"
                min={-180}
                max={180}
                value={centerLon}
                onChange={(value) => {
                  setCenterLon(value);
                  if (value !== '' && centerLat !== '')
                    setSearchCenter({
                      latitude: Number(centerLat),
                      longitude: Number(value),
                    });
                  else setSearchCenter(undefined);
                }}
              />
              <Btn
                type="button"
                onClick={() => {
                  setSearchCenter(undefined);
                  setCenterLat('');
                  setCenterLon('');
                }}
              >
                Usar centro da região
              </Btn>
            </fieldset>
            <p className={styles.hint}>
              Escolha um centro no mapa ou use o viewport da região informado
              pelo Google. Alterações de raio e centro valem para uma nova
              busca. O limite de tempo preserva resultados parciais, inclusive
              ao retomar pelo histórico.
            </p>
            <label className={styles.emailOption}>
              <input
                type="checkbox"
                checked={extractEmails}
                onChange={(event) => setExtractEmails(event.target.checked)}
                disabled={busy}
              />
              Extrair e-mails públicos dos sites
            </label>
            <p className={styles.hint}>
              Após a busca, consulta até dois sites por atualização. Sites
              indisponíveis ou bloqueados são ignorados; os demais contatos
              permanecem disponíveis. O limite de tempo inclui esta etapa.
            </p>
          </details>
        </form>
        {action && action !== 'search' && (
          <output className={styles.hint}>
            <LoaderCircle
              size={14}
              className={styles.spin}
              aria-hidden="true"
            />{' '}
            {action === 'csv'
              ? 'Lendo arquivo CSV…'
              : action === 'check'
                ? 'Verificando conexão…'
                : 'Importando contatos…'}
          </output>
        )}
        {actionError && (
          <p className={styles.error + ' ' + styles.feedback} role="alert">
            {actionError}
          </p>
        )}
        {success && (
          <output className={styles.success + ' ' + styles.feedback}>
            <Check size={16} aria-hidden="true" />
            {success}
          </output>
        )}
        {needsLogin && (
          <p className={styles.error + ' ' + styles.feedback} role="alert">
            <Link href="/login">Entrar novamente para continuar.</Link>
          </p>
        )}
      </section>

      <div className={'metric-grid ' + styles.metrics}>
        <div className={styles.metricResults}>
          <Metric
            label="Resultados"
            value={String(records.length)}
            note="Na busca ou arquivo atual"
            icon={Building2}
          />
        </div>
        <div className={styles.metricPhone}>
          <Metric
            label="Com telefone"
            value={String(records.filter((item) => !!item.place.phone).length)}
            note="Telefone informado"
            icon={Phone}
          />
        </div>
        <div className={styles.metricNoSite}>
          <Metric
            label="Sem site"
            value={String(records.filter((item) => !item.place.website).length)}
            note="Site não informado"
            icon={Globe}
          />
        </div>
        <div className={styles.metricCrm}>
          <Metric
            label="Já no CRM"
            value={String(records.filter((item) => !!item.duplicate).length)}
            note="Cadastros identificados"
            icon={Check}
          />
        </div>
      </div>

      <div className={styles.workArea}>
        <section
          className={styles.results}
          aria-labelledby={uid + '-results'}
          aria-busy={jobLoading}
        >
          <div className={styles.resultHeader}>
            <div>
              <div className={styles.resultTitle}>
                <h2 id={uid + '-results'}>Resultados</h2>
                {currentJob && (
                  <Badge tone={STATUS[currentJob.status].tone}>
                    {STATUS[currentJob.status].label}
                  </Badge>
                )}
                {source === 'csv' && csv && (
                  <Badge tone="gray">CSV local</Badge>
                )}
              </div>
              {currentJob && (
                <>
                  <p className={styles.sourceTitle}>
                    {currentJob.niche} · {currentJob.region}
                  </p>
                  <time className={styles.date} dateTime={currentJob.createdAt}>
                    Busca de {dateLabel(currentJob.createdAt)}
                  </time>
                </>
              )}
              {source === 'csv' && csv && (
                <>
                  <p className={styles.sourceTitle}>
                    Origem: arquivo {csv.name}
                  </p>
                  <time className={styles.date} dateTime={csv.createdAt}>
                    Carregado nesta sessão em {dateLabel(csv.createdAt)}
                  </time>
                  <p className={styles.hint}>
                    Nicho e região acima serão usados na importação deste
                    arquivo.
                  </p>
                </>
              )}
            </div>
            {hasSource && (
              <div className={styles.resultActions}>
                <Btn
                  type="button"
                  className={styles.action}
                  disabled={busy || !exportRows.length}
                  onClick={exportCsv}
                  aria-label={
                    'Exportar CSV com ' +
                    exportRows.length +
                    (selectedRows.length
                      ? ' contatos selecionados'
                      : ' contatos do filtro')
                  }
                >
                  <Download size={15} aria-hidden="true" />
                  Exportar CSV ({exportRows.length})
                </Btn>
              </div>
            )}
          </div>
          {currentJob?.progress && (
            <output className={styles.hint}>
              Páginas: {currentJob.progress.pages}/
              {currentJob.progress.pageLimit} · {currentJob.progress.terms}{' '}
              termos · raio da coleta:{' '}
              {(currentJob.radius / 1000).toLocaleString('pt-BR')} km.
              {currentJob.progress.outsideRadius > 0 &&
                ' ' + currentJob.progress.outsideRadius + ' fora do raio.'}
              {currentJob.progress.missingCoordinates > 0 &&
                ' ' +
                  currentJob.progress.missingCoordinates +
                  ' sem coordenadas válidas.'}
              {currentJob.progress.reason === 'time-limit' &&
                ' Limite de tempo atingido; os resultados parciais foram preservados.'}
              {currentJob.progress.phase === 'emails' &&
                ' E-mails: ' +
                  currentJob.progress.emailIndex +
                  '/' +
                  currentJob.results.length +
                  ' contatos processados; ' +
                  currentJob.progress.emailVisited +
                  ' sites consultados, ' +
                  currentJob.progress.emailFailed +
                  ' indisponíveis.'}
            </output>
          )}
          {currentJob && active(currentJob.status) && (
            <output className={styles.notice + ' ' + styles.feedback}>
              <Info size={16} aria-hidden="true" />
              <span>
                A coleta avança enquanto esta área está aberta. Você pode
                retomar pelo histórico. Os resultados parciais já podem ser
                usados.
              </span>
            </output>
          )}
          {currentJob?.status === 'failed' && (
            <p className={styles.error + ' ' + styles.feedback} role="alert">
              {currentJob.error ||
                'A coleta foi interrompida. Tente uma nova busca.'}
              {records.length > 0 &&
                ' Os resultados encontrados continuam disponíveis abaixo.'}
            </p>
          )}
          {jobError && (
            <div className={styles.error + ' ' + styles.feedback} role="alert">
              <span>{jobError}</span>
              <Btn
                type="button"
                small
                disabled={busy || jobLoading}
                onClick={() => setJobVersion((version) => version + 1)}
              >
                Tentar novamente
              </Btn>
            </div>
          )}
          {jobLoading && !hasSource ? (
            <output className={styles.loading}>
              <LoaderCircle
                size={18}
                className={styles.spin}
                aria-hidden="true"
              />
              Carregando busca…
            </output>
          ) : !hasSource ? (
            <>
              <Nothing
                title="Escolha onde começar."
                description="Busque um nicho e uma região acima ou retome uma busca do histórico. Você também pode carregar um CSV em Mais opções."
              />
            </>
          ) : (
            <>
              {resultFilters}
              {resultSelection}
              <p className={styles.hint}>
                Até 200 leads por importação. Já cadastrados ficam fora da
                seleção. O CSV inclui{' '}
                {selectedRows.length
                  ? 'os contatos selecionados'
                  : 'todos os resultados deste filtro'}
                .
              </p>
              <p className={styles.notice}>
                Os contatos importados ficam em Leads. Prospecção de Redes é uma
                área separada, para Instagram e X.
              </p>
              <div>
                {filtered.length ? (
                  <>
                    {view === 'panel' && (
                      <div className={'panel table-panel ' + styles.tablePanel}>
                        <Table className={styles.resultsTable}>
                          <caption className="sr-only">
                            Empresas encontradas: {filtered.length}. Página{' '}
                            {currentPage} de {pageCount}.
                          </caption>
                          <TableHeader>
                            <TableRow>
                              <TableHead className={styles.checkCell}>
                                <span className="sr-only">Selecionar</span>
                              </TableHead>
                              <TableHead scope="col">Empresa</TableHead>
                              <TableHead scope="col">Contato e links</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {visible.map((item) => (
                              <TableRow
                                key={item.key}
                                className={
                                  selected.has(item.key) && !item.duplicate
                                    ? styles.selectedRow
                                    : ''
                                }
                              >
                                <TableCell className={styles.checkCell}>
                                  {selectControl(item, 'table')}
                                </TableCell>
                                <TableCell>
                                  <strong className={styles.placeName}>
                                    {item.place.name}
                                  </strong>
                                  {placeDescription(item.place)}
                                  {badges(item)}
                                </TableCell>
                                <TableCell>
                                  <span className={styles.placePhone}>
                                    {item.place.phone
                                      ? (item.place.phone.startsWith('+')
                                          ? ''
                                          : '+') + item.place.phone
                                      : 'Telefone não informado'}
                                  </span>
                                  <PlaceLinks
                                    place={item.place}
                                    paused={item.duplicate?.optOut}
                                  />
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    )}
                    {resultCards}
                    {pageCount > 1 && (
                      <nav
                        className={styles.pagination}
                        aria-label="Páginas dos resultados"
                      >
                        <span>
                          {(currentPage - 1) * PAGE_SIZE + 1}–
                          {Math.min(currentPage * PAGE_SIZE, filtered.length)}{' '}
                          de {filtered.length} resultados
                        </span>
                        <div className={styles.paginationActions}>
                          <Btn
                            type="button"
                            className={styles.action}
                            disabled={busy || currentPage === 1}
                            onClick={() => setPage(currentPage - 1)}
                          >
                            Anterior
                          </Btn>
                          <span className={styles.date}>
                            {currentPage} / {pageCount}
                          </span>
                          <Btn
                            type="button"
                            className={styles.action}
                            disabled={busy || currentPage === pageCount}
                            onClick={() => setPage(currentPage + 1)}
                          >
                            Próxima
                          </Btn>
                        </div>
                      </nav>
                    )}
                  </>
                ) : (
                  <Nothing
                    title={
                      records.length
                        ? 'Nenhuma empresa neste filtro.'
                        : currentJob && active(currentJob.status)
                          ? 'A busca está em andamento.'
                          : 'Nenhuma empresa encontrada.'
                    }
                    description={
                      records.length
                        ? 'Ajuste a busca textual ou escolha outro filtro.'
                        : currentJob && active(currentJob.status)
                          ? 'Aguarde nesta área. Novos resultados aparecerão conforme a coleta avançar.'
                          : 'Tente outro nicho ou uma região diferente.'
                    }
                  />
                )}
              </div>
              <p className={styles.hint}>
                Os links abrem em nova aba. Ter telefone não confirma
                disponibilidade no WhatsApp.
              </p>
            </>
          )}
        </section>

        <aside
          className={'panel ' + styles.history}
          aria-labelledby={uid + '-history'}
        >
          <div className={styles.historyHeader}>
            <h2 id={uid + '-history'}>Histórico de buscas</h2>
            <Btn
              type="button"
              className={styles.reload}
              disabled={busy || overviewLoading}
              onClick={() => setOverviewVersion((version) => version + 1)}
              aria-label="Recarregar histórico de buscas"
              title="Recarregar histórico"
            >
              <RefreshCw
                size={15}
                className={overviewLoading ? styles.spin : ''}
                aria-hidden="true"
              />
            </Btn>
          </div>
          <p className={styles.emptyHint}>
            As 20 buscas mais recentes. Selecione uma busca ativa para retomar.
          </p>
          {overviewError && (
            <p className={styles.error} role="alert">
              {overviewError}
            </p>
          )}
          {overviewLoading && !overview && (
            <output className={styles.hint}>Carregando histórico…</output>
          )}
          <ul className={styles.historyList}>
            {csv && (
              <li>
                <button
                  type="button"
                  className={styles.historyItem}
                  disabled={lockHistory}
                  aria-current={source === 'csv' ? 'true' : undefined}
                  onClick={() => {
                    setSource('csv');
                    resetSelection();
                    setJobError('');
                  }}
                >
                  <strong>{csv.name}</strong>
                  <div className={styles.historyMeta}>
                    <Badge tone="gray">CSV local</Badge>
                    <span>{csv.places.length} resultados</span>
                  </div>
                  <span className={styles.date}>Arquivo desta sessão</span>
                </button>
              </li>
            )}
            {overview?.jobs.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={styles.historyItem}
                  disabled={lockHistory}
                  aria-current={
                    source === 'job' && item.id === selectedId
                      ? 'true'
                      : undefined
                  }
                  onClick={() => selectJob(item)}
                >
                  <strong>{item.niche}</strong>
                  <p className={styles.placeMeta}>{item.region}</p>
                  <div className={styles.historyMeta}>
                    <Badge tone={STATUS[item.status].tone}>
                      {STATUS[item.status].label}
                    </Badge>
                    <span>{item.resultCount} resultados</span>
                  </div>
                  <time className={styles.date} dateTime={item.createdAt}>
                    {dateLabel(item.createdAt)}
                  </time>
                </button>
              </li>
            ))}
          </ul>
          {!overviewLoading && !overviewError && !overview?.jobs.length && (
            <p className={styles.emptyHint}>
              Suas buscas aparecerão aqui depois da primeira coleta.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
