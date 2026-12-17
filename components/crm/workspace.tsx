'use client';
import { Toaster, toast } from '@/components/ui/toast';
import type { Snapshot } from '@/lib/types';
import type { MapsPlace } from '@/lib/maps';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useWebMcp } from './webmcp';
export interface CaptureViewMemory {
  source: 'job' | 'csv';
  selectedId: string;
  csv: { name: string; createdAt: string; places: MapsPlace[] } | null;
  selected: string[];
  query: string;
  filter: 'all' | 'phone' | 'no-site' | 'new';
  category: string;
  minRating: number;
  sort: string;
  phoneOnly: boolean;
  newOnly: boolean;
  noSiteOnly: boolean;
  focusedId: string;
}
type Workspace = {
  captureViewMemory: React.RefObject<CaptureViewMemory | null>;
  snapshot: Snapshot | null;
  busy: boolean;
  error: string;
  loginRequired: boolean;
  mutationError: string;
  clearMutationError: () => void;
  refresh: () => Promise<void>;
  run: (
    type: string,
    payload: Record<string, unknown>,
    message?: string,
  ) => Promise<boolean>;
  upload: (entityId: string, file: File) => Promise<boolean>;
};
const Context = createContext<Workspace | null>(null);
export const notify = (title: string, type = 'success') =>
  toast.add({ title, type, timeout: type === 'error' ? 7000 : 3500 });
export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const captureViewMemory = useRef<CaptureViewMemory | null>(null);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [loginRequired, setLoginRequired] = useState(false),
    [mutationError, setMutationError] = useState('');
  const current = useRef<Snapshot | null>(null),
    locked = useRef(false),
    retry = useRef<{ signature: string; id: string } | null>(null);
  const assign = useCallback((s: Snapshot) => {
    if (
      current.current &&
      current.current.mode === s.mode &&
      current.current.revision > s.revision
    )
      return;
    current.current = s;
    setSnapshot(s);
  }, []);
  const refresh = useCallback(async () => {
    try {
      const r = await fetch('/api/state', {
          cache: 'no-store',
          signal: AbortSignal.timeout(20000),
        }),
        data = (await r.json()) as Snapshot & { error?: string };
      if (!r.ok) {
        if (r.status === 401) {
          captureViewMemory.current = null;
          setLoginRequired(true);
          current.current = null;
          setSnapshot(null);
        }
        throw new Error(data.error || 'Não foi possível carregar os dados.');
      }
      assign(data);
      setError('');
      setLoginRequired(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível conectar.');
    }
  }, [assign]);
  useEffect(() => {
    const initial = setTimeout(() => void refresh(), 0);
    const focus = () => {
      if (!locked.current) void refresh();
    };
    window.addEventListener('focus', focus);
    const timer = setInterval(focus, 60000);
    return () => {
      window.removeEventListener('focus', focus);
      clearInterval(timer);
      clearTimeout(initial);
    };
  }, [refresh]);
  const run = useCallback(
    async (
      type: string,
      payload: Record<string, unknown>,
      message = 'Alterações salvas.',
    ) => {
      if (locked.current || !current.current) return false;
      locked.current = true;
      setBusy(true);
      setMutationError('');
      const signature = JSON.stringify({ type, payload });
      const key =
        retry.current?.signature === signature
          ? retry.current.id
          : crypto.randomUUID();
      retry.current = { signature, id: key };
      try {
        const r = await fetch('/api/state', {
          method: 'POST',
          signal: AbortSignal.timeout(20000),
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type,
            payload,
            id: key,
            revision: current.current.revision,
          }),
        });
        const data = (await r.json()) as Snapshot & { error?: string };
        if (!r.ok) {
          retry.current = null;
          if (r.status === 409) await refresh();
          if (r.status === 401) {
            captureViewMemory.current = null;
            setLoginRequired(true);
            current.current = null;
            setSnapshot(null);
          }
          throw new Error(data.error || 'Não foi possível salvar.');
        }
        assign(data);
        retry.current = null;
        notify(message);
        return true;
      } catch (e) {
        setMutationError(
          e instanceof Error
            ? e.message
            : 'Não foi possível salvar. Tente novamente.',
        );
        notify(
          e instanceof Error
            ? e.message
            : 'Falha de conexão. Confira sua conexão e tente novamente.',
          'error',
        );
        return false;
      } finally {
        locked.current = false;
        setBusy(false);
      }
    },
    [refresh, assign],
  );
  const upload = async (entityId: string, file: File) => {
    if (locked.current) return false;
    locked.current = true;
    setBusy(true);
    try {
      const form = new FormData();
      form.set('entityId', entityId);
      form.set('file', file);
      const r = await fetch('/api/files', { method: 'POST', body: form });
      const data = (await r.json()) as Snapshot & { error?: string };
      if (!r.ok) throw new Error(data.error);
      assign(data);
      notify('Arquivo anexado.');
      return true;
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Falha ao anexar.', 'error');
      return false;
    } finally {
      locked.current = false;
      setBusy(false);
    }
  };
  useWebMcp(snapshot, run);
  return (
    <Context.Provider
      value={{
        captureViewMemory,
        snapshot,
        busy,
        error,
        loginRequired,
        mutationError,
        clearMutationError: () => setMutationError(''),
        refresh,
        run,
        upload,
      }}
    >
      <Toaster>{children}</Toaster>
    </Context.Provider>
  );
}
export function useWorkspace() {
  const c = useContext(Context);
  if (!c) throw new Error('Workspace indisponível');
  return c;
}
