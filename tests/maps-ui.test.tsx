import assert from 'node:assert/strict';
import { after, afterEach, test } from 'node:test';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MapsCapture } from '../components/crm/maps-capture.tsx';
import { WorkspaceProvider } from '../components/crm/workspace.tsx';
import { applyCommand } from '../lib/domain.ts';
import { emptyState } from '../lib/seed.ts';
import type { MapsJob } from '../lib/maps-jobs.ts';
import type { MapsPlace } from '../lib/maps.ts';
import { closeDom } from './dom-setup.ts';
const originalFetch = globalThis.fetch;
const place = (id: string, name: string, site = ''): MapsPlace => ({
  id, placeId: id, name, phone: '', emails: [], website: site, category: 'Barbearia',
  address: 'Rua de Teste, ' + id + ', Cidade Fixture', rating: 4.5, reviews: 10,
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(name),
});
const places = [place('ChIJKnown', 'Empresa já cadastrada', 'https://exemplo.test/'), place('ChIJNew', 'Empresa nova')];
let state = emptyState(), revision = 0;
let overviewFails = false;
let submitted: Record<string, unknown> | undefined;
let imports = 0;
const job: MapsJob = {
  id: '60a6a5ee-ef08-4d86-aa69-2daea4a71700', niche: 'Barbearias', region: 'Cidade Fixture', depth: 1,
  radius: 10000, extractEmails: false, status: 'completed', error: '', results: places,
  createdAt: '2026-12-09T12:00:00Z', updatedAt: '2026-12-09T12:00:05Z',
};
let hasHistory = true;
function start() {
  globalThis.fetch = async (input, init) => {
    const url = String(input);
    if (url === '/api/state') {
      if (init?.method === 'POST') {
        const command = JSON.parse(String(init.body));
        state = applyCommand(state, command);
        revision++;
        if (command.type === 'maps.import') imports++;
      }
      return Response.json({ state, revision, mode: 'local', protected: true });
    }
    if (url === '/api/maps') {
      if (overviewFails) return Response.json({ error: 'Entre com sua conta para acessar a Gobime.' }, { status: 401 });
      if (init?.method === 'POST') {
        submitted = JSON.parse(String(init.body));
        hasHistory = true;
        return Response.json({ job });
      }
      const { results, ...summary } = job;
      return Response.json({ configured: true, jobs: hasHistory ? [{ ...summary, resultCount: results.length }] : [] });
    }
    if (url === '/api/maps/' + job.id) return Response.json({ job });
    throw new Error('Unexpected test request: ' + url);
  };
  return render(<WorkspaceProvider><MapsCapture /></WorkspaceProvider>);
}
afterEach(() => {
  cleanup();
  state = emptyState(); revision = 0; overviewFails = false; submitted = undefined; imports = 0; hasHistory = true;
  localStorage.clear();
});
after(() => { globalThis.fetch = originalFetch; closeDom(); });

void test('histórico, filtros e seleção importam somente novos contatos e atualizam duplicados', async () => {
  state = applyCommand(state, { type: 'maps.import', payload: { places: [places[0]], niche: 'Barbearias', region: 'Cidade Fixture' } });
  const user = userEvent.setup();
  start();
  const selectAll = await screen.findByRole('checkbox', { name: /^Selecionar visíveis/ });
  await waitFor(() => assert.ok(screen.getAllByRole('checkbox', { name: 'Já no CRM: Empresa já cadastrada' }).every(el => el.getAttribute('aria-disabled') === 'true' || el.hasAttribute('disabled'))));
  await user.selectOptions(screen.getByLabelText('Mostrar'), 'no-site');
  assert.equal(screen.queryByRole('checkbox', { name: 'Já no CRM: Empresa já cadastrada' }), null);
  await user.click(selectAll);
  await user.click(screen.getByRole('button', { name: 'Importar 1 leads' }));
  await screen.findByText('Importação concluída. Confira os contatos em Leads.');
  assert.equal(imports, 1);
  assert.equal(state.companies.length, 2);
  assert.equal(state.opportunities.length, 2);
  assert.ok(screen.getAllByRole('checkbox', { name: 'Já no CRM: Empresa nova' }).length > 0);
  assert.equal(screen.getByRole('button', { name: /Importar.*leads/ }).hasAttribute('disabled'), true);
});

void test('formulário envia nicho, região e limite e apresenta resultados sem configuração externa', async () => {
  hasHistory = false;
  const user = userEvent.setup();
  start();
  await waitFor(() => assert.equal(screen.getByRole('button', { name: 'Buscar no Google Maps' }).hasAttribute('disabled'), false));
  await user.type(screen.getByLabelText('Nicho'), 'Barbearias');
  await user.type(screen.getByLabelText('Região'), 'Cidade Fixture');
  await user.selectOptions(screen.getByLabelText('Quantidade máxima'), '3');
  await user.click(screen.getByRole('button', { name: 'Buscar no Google Maps' }));
  await screen.findByRole('checkbox', { name: /^Selecionar visíveis/ });
  assert.equal(submitted?.niche, 'Barbearias');
  assert.equal(submitted?.region, 'Cidade Fixture');
  assert.equal(submitted?.depth, 3);
  assert.match(String(submitted?.id), /^[\da-f-]{36}$/i);
  assert.equal(screen.queryByText(/Docker|VPS|chave API/i), null);
});

void test('sessão expirada informa erro e impede novas buscas', async () => {
  overviewFails = true;
  start();
  await screen.findByRole('link', { name: 'Entrar novamente para continuar.' });
  assert.equal(screen.getByRole('button', { name: 'Buscar no Google Maps' }).hasAttribute('disabled'), true);
  assert.ok(screen.getAllByRole('alert').length > 0);
  assert.equal(submitted, undefined);
});
