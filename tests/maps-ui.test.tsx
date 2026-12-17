import assert from 'node:assert/strict';
import { after, afterEach, test } from 'node:test';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MapsCapture } from '../components/crm/maps-capture.tsx';
import { WorkspaceProvider } from '../components/crm/workspace.tsx';
import { applyCommand } from '../lib/domain.ts';
import { emptyState } from '../lib/seed.ts';
import type { MapsJob } from '../lib/maps-jobs.ts';
import type { MapsPlace } from '../lib/maps.ts';
import { closeDom } from './dom-setup.ts';
const originalFetch = globalThis.fetch;
Object.defineProperty(window.SVGSVGElement.prototype, 'createSVGRect', {
  value: () => ({}),
  configurable: true,
});
const place = (id: string, name: string, site = ''): MapsPlace => ({
  id,
  placeId: id,
  name,
  phone: '',
  emails: [],
  website: site,
  category: 'Barbearia',
  address: 'Rua de Teste, ' + id + ', Cidade Fixture',
  rating: 4.5,
  reviews: 10,
  latitude: -23,
  longitude: -47,
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent(name),
});
const places = [
  place('ChIJKnown', 'Empresa já cadastrada', 'https://exemplo.test/'),
  place('ChIJNew', 'Empresa nova'),
];
let state = emptyState(),
  revision = 0;
let overviewFails = false;
let submitted: Record<string, unknown> | undefined;
let imports = 0;
const job: MapsJob = {
  id: '60a6a5ee-ef08-4d86-aa69-2daea4a71700',
  niche: 'Barbearias',
  region: 'Cidade Fixture',
  depth: 1,
  radius: 10000,
  extractEmails: false,
  status: 'completed',
  error: '',
  results: places,
  center: { latitude: -23, longitude: -47 },
  createdAt: '2026-12-09T12:00:00Z',
  updatedAt: '2026-12-09T12:00:05Z',
};
let hasHistory = true;
let jobResult = job;
let locationCalls = 0;
function start(view: 'panel' | 'map' = 'panel') {
  globalThis.fetch = async (input, init) => {
    const url = input instanceof Request ? input.url : input.toString();
    if (url === '/api/state') {
      if (init?.method === 'POST') {
        assert.equal(typeof init.body, 'string');
        const command = JSON.parse(init.body as string);
        state = applyCommand(state, command);
        revision++;
        if (command.type === 'maps.import') imports++;
      }
      return Response.json({ state, revision, mode: 'local', protected: true });
    }
    if (url === '/api/maps') {
      if (overviewFails)
        return Response.json(
          { error: 'Entre com sua conta para acessar a Gobime.' },
          { status: 401 },
        );
      if (init?.method === 'POST') {
        assert.equal(typeof init.body, 'string');
        submitted = JSON.parse(init.body as string);
        hasHistory = true;
        return Response.json({ job });
      }
      const { results, ...summary } = job;
      return Response.json({
        configured: true,
        jobs: hasHistory ? [{ ...summary, resultCount: results.length }] : [],
      });
    }
    if (url === '/api/maps/' + job.id) return Response.json({ job: jobResult });
    if (url === '/api/maps/' + job.id + '/locations') {
      locationCalls++;
      jobResult = {
        ...jobResult,
        center: job.center,
        results: jobResult.results.map((place) => ({
          ...place,
          latitude: -23,
          longitude: -47,
        })),
      };
      return Response.json({
        job: jobResult,
        matched: jobResult.results.length,
        remaining: 0,
        nextPage: null,
      });
    }
    throw new Error('Unexpected test request: ' + url);
  };
  return render(
    <WorkspaceProvider>
      <MapsCapture view={view} />
    </WorkspaceProvider>,
  );
}
afterEach(() => {
  cleanup();
  state = emptyState();
  revision = 0;
  overviewFails = false;
  submitted = undefined;
  imports = 0;
  hasHistory = true;
  jobResult = job;
  locationCalls = 0;
  localStorage.clear();
});
after(() => {
  globalThis.fetch = originalFetch;
  closeDom();
});

void test('histórico, filtros e seleção importam somente novos contatos e atualizam duplicados', async () => {
  state = applyCommand(state, {
    type: 'maps.import',
    payload: {
      places: [places[0]],
      niche: 'Barbearias',
      region: 'Cidade Fixture',
    },
  });
  const user = userEvent.setup();
  start();
  const selectAll = await screen.findByRole('checkbox', {
    name: /^Selecionar visíveis/,
  });
  await waitFor(() =>
    assert.ok(
      screen
        .getAllByRole('checkbox', { name: 'Já no CRM: Empresa já cadastrada' })
        .every(
          (el) =>
            el.getAttribute('aria-disabled') === 'true' ||
            el.hasAttribute('disabled'),
        ),
    ),
  );
  await user.selectOptions(screen.getByLabelText('Mostrar'), 'no-site');
  assert.equal(
    screen.queryByRole('checkbox', {
      name: 'Já no CRM: Empresa já cadastrada',
    }),
    null,
  );
  await user.click(selectAll);
  await user.click(screen.getByRole('button', { name: 'Importar 1 leads' }));
  await screen.findByText(
    'Importação concluída. Confira os contatos em Leads.',
  );
  assert.equal(imports, 1);
  assert.equal(state.companies.length, 2);
  assert.equal(state.opportunities.length, 2);
  assert.ok(
    screen.getAllByRole('checkbox', { name: 'Já no CRM: Empresa nova' })
      .length > 0,
  );
  assert.equal(
    screen
      .getByRole('button', { name: /Importar.*leads/ })
      .hasAttribute('disabled'),
    true,
  );
});

void test('formulário envia nicho, região e limite e apresenta resultados sem configuração externa', async () => {
  hasHistory = false;
  const user = userEvent.setup();
  start();
  await waitFor(() =>
    assert.equal(
      screen
        .getByRole('button', { name: 'Buscar no Google Maps' })
        .hasAttribute('disabled'),
      false,
    ),
  );
  await user.type(screen.getByLabelText('Nicho'), 'Barbearias');
  await user.type(screen.getByLabelText('Região'), 'Cidade Fixture');
  for (const value of ['1', '3', '6', '10'])
    assert.ok(
      screen
        .getByLabelText('Quantidade máxima')
        .querySelector('option[value="' + value + '"]'),
    );
  await user.selectOptions(screen.getByLabelText('Quantidade máxima'), '10');
  await user.click(
    screen.getByRole('button', { name: 'Buscar no Google Maps' }),
  );
  await screen.findByRole('checkbox', { name: /^Selecionar visíveis/ });
  assert.equal(submitted?.niche, 'Barbearias');
  assert.equal(submitted?.region, 'Cidade Fixture');
  assert.equal(submitted?.depth, 10);
  assert.equal(submitted?.radius, 10000);
  assert.equal(submitted?.language, 'pt');
  assert.equal(submitted?.extractEmails, false);
  assert.equal(submitted?.maxTime, undefined);
  assert.match(String(submitted?.id), /^[\da-f-]{36}$/i);
  assert.equal(screen.queryByText(/Docker|VPS|chave API/i), null);
});

void test('Painel e Mapa têm destinos distintos e preservam a busca e a seleção ao mudar de tela', async () => {
  const user = userEvent.setup();
  const rendered = start();
  await screen.findAllByRole('checkbox', { name: 'Selecionar Empresa nova' });
  assert.equal(
    screen.queryByRole('region', { name: 'Mapa de estabelecimentos' }),
    null,
  );
  assert.ok(screen.getByRole('heading', { name: 'Buscar empresas' }));
  assert.ok(screen.getByRole('heading', { name: 'Histórico de buscas' }));
  assert.equal(
    screen.getByRole('link', { name: /^Mapa$/ }).getAttribute('href'),
    '/crm/captacao-mapa?busca=' + job.id,
  );
  await user.click(
    screen.getAllByRole('checkbox', { name: 'Selecionar Empresa nova' })[0],
  );
  rendered.rerender(
    <WorkspaceProvider>
      <MapsCapture key="map-route" view="map" />
    </WorkspaceProvider>,
  );
  await screen.findByRole('checkbox', { name: 'Selecionar Empresa nova' });
  assert.equal(
    screen.getByRole('link', { name: /^Mapa$/ }).getAttribute('aria-current'),
    'page',
  );
  assert.ok(screen.getByRole('region', { name: 'Mapa de estabelecimentos' }));
  assert.equal(
    screen.queryByRole('heading', { name: 'Buscar empresas' }),
    null,
  );
  assert.equal(
    screen.queryByRole('heading', { name: 'Histórico de buscas' }),
    null,
  );
  assert.equal(screen.queryByRole('table'), null);
  assert.equal(
    screen.getByLabelText('Busca no mapa').querySelector('option:checked')?.getAttribute('value'),
    job.id,
  );
  assert.equal(
    screen
      .getByRole('checkbox', { name: 'Selecionar Empresa nova' })
      .getAttribute('aria-checked'),
    'true',
  );
  assert.ok(screen.getByRole('button', { name: 'Importar 1 leads' }));
  assert.equal(imports, 0);
  assert.equal(submitted, undefined);
});

void test('abrir uma busca antiga no mapa recupera coordenadas reais sem importar ou substituir contatos', async () => {
  jobResult = {
    ...job,
    center: undefined,
    results: places.map(
      ({ latitude: _lat, longitude: _lon, ...place }) => place,
    ),
  };
  const before = structuredClone(jobResult.results);
  start('map');
  await waitFor(() => assert.equal(locationCalls, 1));
  await waitFor(() =>
    assert.equal(
      screen.queryByText('Atualizando localizações da busca salva…'),
      null,
    ),
  );
  assert.deepEqual(
    jobResult.results.map(
      ({ latitude: _lat, longitude: _lon, ...place }) => place,
    ),
    before,
  );
  assert.equal(
    jobResult.results.filter((place) => typeof place.latitude === 'number')
      .length,
    2,
  );
  assert.equal(imports, 0);
  assert.equal(submitted, undefined);
});

void test('opções avançadas enviam raio, centro, idioma, tempo e extração de e-mails no request', async () => {
  hasHistory = false;
  const user = userEvent.setup();
  start();
  const searchButton = screen.getByRole('button', {
    name: 'Buscar no Google Maps',
  });
  await waitFor(() =>
    assert.equal(searchButton.hasAttribute('disabled'), false),
  );
  await user.type(screen.getByLabelText('Nicho'), 'Barbearias, Salões');
  await user.type(screen.getByLabelText('Região'), 'Cidade Fixture');
  await user.selectOptions(screen.getByLabelText('Quantidade máxima'), '6');
  await user.click(screen.getByText('Opções da busca e área no mapa'));
  await user.selectOptions(screen.getByLabelText('Idioma'), 'es');
  await user.selectOptions(screen.getByLabelText('Limite de tempo'), '600');
  const radius = screen.getByRole('slider', { name: /^Raio da busca:/ });
  assert.equal(radius.getAttribute('min'), '100');
  assert.equal(radius.getAttribute('max'), '50000');
  fireEvent.change(radius, { target: { value: '2000' } });
  fireEvent.change(screen.getByLabelText('Latitude do centro (opcional)'), {
    target: { value: '-12.345' },
  });
  fireEvent.change(screen.getByLabelText('Longitude do centro (opcional)'), {
    target: { value: '-45.678' },
  });
  await user.click(
    screen.getByRole('checkbox', {
      name: 'Extrair e-mails públicos dos sites',
    }),
  );
  await user.click(searchButton);
  await waitFor(() => assert.ok(submitted));
  const { id, ...input } = submitted!;
  assert.match(String(id), /^[\da-f-]{36}$/i);
  assert.deepEqual(input, {
    niche: 'Barbearias, Salões',
    region: 'Cidade Fixture',
    depth: 6,
    radius: 2000,
    language: 'es',
    maxTime: 600,
    extractEmails: true,
    latitude: -12.345,
    longitude: -45.678,
  });
});

void test('sessão expirada informa erro e impede novas buscas', async () => {
  overviewFails = true;
  start();
  await screen.findByRole('link', { name: 'Entrar novamente para continuar.' });
  assert.equal(
    screen
      .getByRole('button', { name: 'Buscar no Google Maps' })
      .hasAttribute('disabled'),
    true,
  );
  assert.ok(screen.getAllByRole('alert').length > 0);
  assert.equal(submitted, undefined);
});
