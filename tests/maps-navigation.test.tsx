import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppRouterContext } from 'next/dist/shared/lib/app-router-context.shared-runtime.js';
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime.js';
import assert from 'node:assert/strict';
import { after, afterEach, mock, test } from 'node:test';
import { WorkspaceProvider } from '../components/crm/workspace.tsx';
import { emptyState } from '../lib/seed.ts';
import { closeDom } from './dom-setup.ts';

// Isolate navigation from the capture workspace owned by the Maps UI tests.
mock.module('../components/crm/maps-capture.tsx', {
  namedExports: {
    MapsCapture: ({ view = 'panel' }: { view?: 'panel' | 'map' }) => (
      <section aria-label={view === 'map' ? 'Área do mapa' : 'Área do painel'} />
    ),
  },
});
const { default: Gobime } = await import('../components/gobime.tsx');
const { default: SectionPage } = await import('../app/(admin)/crm/[section]/page.tsx');
const { default: LegacyPage } = await import('../app/(admin)/[section]/page.tsx');
const originalFetch = globalThis.fetch;
const pushed: string[] = [];
const router = {
  bfcacheId: 'maps-navigation-test',
  back() {},
  forward() {},
  refresh() {},
  push(href: string) { pushed.push(href); },
  replace() {},
  prefetch: async () => {},
  hmrRefresh() {},
} as AppRouterInstance;
const RouterContext = AppRouterContext!;
globalThis.fetch = async (input) => {
  assert.equal(input instanceof Request ? input.url : String(input), '/api/state');
  return Response.json({ state: emptyState(), revision: 0, mode: 'local', protected: false });
};
const workspace = (section: string) => (
  <RouterContext.Provider value={router}>
    <WorkspaceProvider><Gobime section={section} /></WorkspaceProvider>
  </RouterContext.Provider>
);

afterEach(() => {
  cleanup();
  localStorage.clear();
  pushed.length = 0;
});
after(() => {
  globalThis.fetch = originalFetch;
  mock.restoreAll();
  closeDom();
});

for (const [section, label] of [['captacao', 'Área do painel'], ['captacao-mapa', 'Área do mapa']] as const) {
  void test(`${section}: submenu aberto, links únicos e página atual acessível`, async () => {
    render(workspace(section));
    await screen.findByRole('region', { name: label });
    const trigger = screen.getByRole('button', { name: 'Captação no Maps' });
    assert.equal(trigger.getAttribute('aria-expanded'), 'true');
    const submenu = document.getElementById(trigger.getAttribute('aria-controls')!);
    assert.ok(submenu);
    assert.equal(submenu.hidden, false);
    assert.equal(screen.getAllByRole('link', { name: 'Painel de captação' }).length, 1);
    assert.equal(screen.getAllByRole('link', { name: 'Mapa' }).length, 1);
    assert.equal(screen.getByRole('link', { name: 'Painel de captação' }).getAttribute('href'), '/crm/captacao');
    assert.equal(screen.getByRole('link', { name: 'Mapa' }).getAttribute('href'), '/crm/captacao-mapa');
    assert.equal(screen.getByRole('link', { current: 'page' }).getAttribute('href'), '/crm/' + section);
    assert.ok(!screen.queryByRole('link', { name: 'Captação no Maps' }));
  });
}

void test('submenu responde a Enter e Espaço e reabre ao mudar para a rota do mapa', async () => {
  const user = userEvent.setup();
  const view = render(workspace('captacao'));
  const trigger = screen.getByRole('button', { name: 'Captação no Maps' });
  trigger.focus();
  await user.keyboard('{Enter}');
  assert.equal(trigger.getAttribute('aria-expanded'), 'false');
  assert.ok(!screen.queryByRole('link', { name: 'Mapa' }));
  await user.keyboard(' ');
  assert.equal(trigger.getAttribute('aria-expanded'), 'true');
  await user.click(trigger);
  view.rerender(workspace('captacao-mapa'));
  assert.equal(screen.getByRole('button', { name: 'Captação no Maps' }).getAttribute('aria-expanded'), 'true');
  await screen.findByRole('region', { name: 'Área do mapa' });
});

void test('submenu inicia fechado nas outras páginas e abre ao entrar na captação', async () => {
  const view = render(workspace('leads'));
  assert.equal(screen.getByRole('button', { name: 'Captação no Maps' }).getAttribute('aria-expanded'), 'false');
  assert.ok(!screen.queryByRole('link', { name: 'Mapa' }));
  view.rerender(workspace('captacao'));
  assert.equal(screen.getByRole('button', { name: 'Captação no Maps' }).getAttribute('aria-expanded'), 'true');
  await screen.findByRole('region', { name: 'Área do painel' });
});

void test('painel tem título e mapa usa workspace sem introdução nem rodapé', async () => {
  const view = render(workspace('captacao'));
  await screen.findByRole('region', { name: 'Área do painel' });
  assert.ok(screen.getByRole('heading', { level: 1, name: 'Painel de captação.' }));
  assert.ok(screen.getByText('Tudo conectado. Tudo no seu ritmo.'));
  view.rerender(workspace('captacao-mapa'));
  await screen.findByRole('region', { name: 'Área do mapa' });
  assert.ok(!screen.queryByRole('heading', { level: 1 }));
  assert.ok(!screen.queryByText('Tudo conectado. Tudo no seu ritmo.'));
  const body = screen.getByRole('main').querySelector('.workspace-body');
  assert.equal(body?.getAttribute('data-maps-view'), 'map');
  assert.ok(body?.classList.contains('maps-workspace'));
});

void test('busca encontra exatamente dois destinos Maps e navega para cada rota', async () => {
  render(workspace('captacao'));
  await screen.findByRole('region', { name: 'Área do painel' });
  for (const [name, href] of [['Mapa', '/crm/captacao-mapa'], ['Painel de captação', '/crm/captacao']] as const) {
    fireEvent.click(screen.getByRole('button', { name: /Buscar na Gobime/ }));
    const dialog = await screen.findByRole('dialog', { name: 'Buscar na Gobime' });
    fireEvent.change(within(dialog).getByRole('combobox'), { target: { value: 'Captação no Maps' } });
    await waitFor(() => assert.equal(within(dialog).getAllByRole('option').length, 2));
    fireEvent.click(within(dialog).getByRole('option', { name }));
    assert.equal(pushed.at(-1), href);
    await waitFor(() => assert.ok(!screen.queryByRole('dialog')));
  }
});

void test('rotas CRM aceitam as duas seções e rejeitam seção desconhecida', async () => {
  for (const section of ['captacao', 'captacao-mapa']) {
    const page = await SectionPage({ params: Promise.resolve({ section }) });
    assert.equal(page.type, Gobime);
    assert.equal(page.props.section, section);
  }
  await assert.rejects(SectionPage({ params: Promise.resolve({ section: 'captacao-inexistente' }) }), /NEXT_HTTP_ERROR_FALLBACK;404/);
});

void test('rotas antigas redirecionam permanentemente aos dois destinos CRM', async () => {
  for (const section of ['captacao', 'captacao-mapa']) {
    await assert.rejects(
      LegacyPage({ params: Promise.resolve({ section }) }),
      (error: unknown) => {
        assert.equal((error as { digest: string }).digest, `NEXT_REDIRECT;replace;/crm/${section};308;`);
        return true;
      },
    );
  }
});
