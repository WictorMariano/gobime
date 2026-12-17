import assert from 'node:assert/strict';
import { after, afterEach, test } from 'node:test';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProfileAvatar, ProfileSettings } from '../components/crm/profile.tsx';
import { WorkspaceProvider } from '../components/crm/workspace.tsx';
import { applyCommand } from '../lib/domain.ts';
import { emptyState } from '../lib/seed.ts';
import type { Command } from '../lib/types.ts';
import { closeDom } from './dom-setup.ts';
import { profileBytes } from './profile-fixtures.ts';

const originalFetch = globalThis.fetch;
const originalCreateObjectURL = URL.createObjectURL.bind(URL);
const originalRevokeObjectURL = URL.revokeObjectURL.bind(URL);
const photoKey =
  'photo:' + 'a'.repeat(64) + ':a13fbb10-41ac-4f6e-b6f5-58fcefb101d8';
let state = emptyState();
let revision = 7;
let commands: Command[] = [];
let uploads: FormData[] = [];
let uploadError = 0;
let settingsError = 0;
let revoked: string[] = [];
let blobId = 0;
URL.createObjectURL = () => 'blob:profile-preview-' + ++blobId;
URL.revokeObjectURL = (url) => {
  revoked.push(url);
};

function start() {
  globalThis.fetch = async (input, init) => {
    const url =
      typeof input === 'string'
        ? input
        : input instanceof URL
          ? input.href
          : input.url;
    if (url === '/api/profile/photo' && init?.method === 'POST') {
      const form = init.body as FormData;
      uploads.push(form);
      if (uploadError)
        return Response.json(
          { error: 'Os dados mudaram. Revise e tente novamente.' },
          { status: uploadError },
        );
      assert.equal(Number(form.get('revision')), revision);
      state = {
        ...state,
        settings: { ...state.settings, profilePhotoKey: photoKey },
      };
      revision++;
      return Response.json({
        state,
        revision,
        mode: 'hosted',
        protected: true,
      });
    }
    assert.equal(url, '/api/state');
    if (init?.method === 'POST') {
      assert.equal(typeof init.body, 'string');
      const command = JSON.parse(
        typeof init.body === 'string' ? init.body : '{}',
      ) as Command;
      commands.push(command);
      if (settingsError)
        return Response.json(
          { error: 'Conflito de edição. Revise os dados.' },
          { status: settingsError },
        );
      state = applyCommand(state, command);
      revision++;
    }
    return Response.json({ state, revision, mode: 'hosted', protected: true });
  };
  return render(
    <WorkspaceProvider>
      <ProfileSettings />
    </WorkspaceProvider>,
  );
}

afterEach(() => {
  cleanup();
  state = emptyState();
  revision = 7;
  commands = [];
  uploads = [];
  uploadError = 0;
  settingsError = 0;
  revoked = [];
});
after(() => {
  globalThis.fetch = originalFetch;
  URL.createObjectURL = originalCreateObjectURL;
  URL.revokeObjectURL = originalRevokeObjectURL;
  closeDom();
});

void test('ProfileAvatar usa somente endpoint privado; erro vira iniciais sem loop e nova chave pode carregar', () => {
  const view = render(
    <ProfileAvatar
      name="Ana Silva"
      photoKey="https://untrusted.test/p.svg?x=1"
      size={42}
    />,
  );
  let img = view.container.querySelector('img')!;
  assert.equal(
    img.getAttribute('src'),
    '/api/profile/photo?key=' +
      encodeURIComponent('https://untrusted.test/p.svg?x=1'),
  );
  assert.equal(img.width, 42);
  fireEvent.error(img);
  assert.equal(view.container.querySelector('img'), null);
  assert.ok(screen.getByText('AS'));
  view.rerender(
    <ProfileAvatar
      name="Ana Silva"
      photoKey="https://untrusted.test/p.svg?x=1"
      size={42}
    />,
  );
  assert.equal(view.container.querySelector('img'), null);
  view.rerender(<ProfileAvatar name="Ana Silva" photoKey={photoKey} />);
  img = view.container.querySelector('img')!;
  assert.equal(
    img.getAttribute('src'),
    '/api/profile/photo?key=' + encodeURIComponent(photoKey),
  );
});

void test('Settings salva contato e empresa sem alterar calendário, flags ou outros campos mais recentes', async () => {
  Object.assign(state.settings, {
    calendarId: 'calendar-old',
    expenseFlags: { forecast: false },
    profilePhotoKey: photoKey,
  });
  const user = userEvent.setup();
  start();
  const name = await screen.findByLabelText('Seu nome');
  await user.clear(name);
  await user.type(name, 'Ana Silva');
  await user.type(
    screen.getByLabelText('E-mail de contato'),
    'contato@example.test',
  );
  await user.type(screen.getByLabelText('Telefone de contato'), '11999998888');
  await user.type(screen.getByLabelText('CNPJ'), '12.345.678/0001-90');
  await user.type(
    screen.getByLabelText('Site da empresa'),
    'https://empresa.test',
  );
  Object.assign(state.settings, {
    calendarId: 'calendar-new',
    expenseFlags: { forecast: true },
  });
  revision++;
  await act(async () => {
    window.dispatchEvent(new Event('focus'));
  });
  await waitFor(() =>
    assert.equal(
      (screen.getByLabelText('Seu nome') as HTMLInputElement).value,
      'Ana Silva',
    ),
  );
  await user.click(screen.getByRole('button', { name: 'Salvar preferências' }));
  await waitFor(() => assert.equal(commands.length, 1));
  const payload = commands[0].payload;
  assert.equal(commands[0].type, 'settings.save');
  assert.equal(payload.owner, 'Ana Silva');
  assert.equal(payload.profileEmail, 'contato@example.test');
  assert.equal(payload.profilePhone, '11999998888');
  assert.equal(payload.companyDocument, '12.345.678/0001-90');
  assert.equal(payload.companyWebsite, 'https://empresa.test');
  assert.equal(payload.calendarId, 'calendar-new');
  assert.deepEqual(payload.expenseFlags, { forecast: true });
  assert.equal(payload.profilePhotoKey, photoKey);
  assert.equal(Object.hasOwn(payload, 'loginEmail'), false);
  assert.equal(uploads.length, 0);
});

void test('campos opcionais ausentes não são materializados com defaults pelo formulário', async () => {
  const user = userEvent.setup();
  start();
  const goal = await screen.findByLabelText('Meta de abordagens / dia');
  await user.clear(goal);
  await user.type(goal, '12');
  await user.click(screen.getByRole('button', { name: 'Salvar preferências' }));
  await waitFor(() => assert.equal(commands.length, 1));
  for (const field of [
    'profileEmail',
    'profilePhone',
    'companyDocument',
    'companyWebsite',
    'profilePhotoKey',
    'calendarId',
  ]) {
    assert.equal(Object.hasOwn(commands[0].payload, field), false, field);
  }
  assert.equal(commands[0].payload.dailyGoal, 12);
});

void test('prévia real, upload com revisão e commandId, refresh e edição de nome preservada após enviar foto', async () => {
  const user = userEvent.setup();
  start();
  const name = await screen.findByLabelText('Seu nome');
  await user.clear(name);
  await user.type(name, 'Novo nome ainda não salvo');
  const file = new File([profileBytes()], 'foto.png', { type: 'image/png' });
  await user.upload(screen.getByLabelText('Selecionar foto do perfil'), file);
  const preview = screen.getByAltText(
    'Prévia da nova foto de Novo nome ainda não salvo',
  ) as HTMLImageElement;
  assert.match(preview.src, /^blob:profile-preview-/);
  assert.equal(uploads.length, 0);
  await user.click(screen.getByRole('button', { name: 'Salvar foto' }));
  await waitFor(() => assert.equal(uploads.length, 1));
  await screen.findByText('Foto salva.');
  assert.equal(uploads[0].get('file'), file);
  assert.equal(uploads[0].get('revision'), '7');
  const commandId = uploads[0].get('commandId');
  assert.equal(typeof commandId, 'string');
  assert.match(
    typeof commandId === 'string' ? commandId : '',
    /^[0-9a-f-]{36}$/,
  );
  assert.equal(
    (screen.getByLabelText('Seu nome') as HTMLInputElement).value,
    'Novo nome ainda não salvo',
  );
  assert.ok(
    document.querySelector(
      'img[src="/api/profile/photo?key=' + encodeURIComponent(photoKey) + '"]',
    ),
  );
  assert.equal(revoked.includes(preview.src), true);
  await user.click(screen.getByRole('button', { name: 'Salvar preferências' }));
  await waitFor(() => assert.equal(commands.length, 1));
  assert.equal(commands[0].payload.profilePhotoKey, photoKey);
  assert.equal(commands[0].payload.owner, 'Novo nome ainda não salvo');
});

void test('upload conflitante mostra erro, mantém a prévia e não muda foto nem perde os dados digitados', async () => {
  uploadError = 409;
  state.settings.profilePhotoKey = photoKey;
  const user = userEvent.setup();
  start();
  const contact = await screen.findByLabelText('Telefone de contato');
  await user.type(contact, '11988887777');
  await user.upload(
    screen.getByLabelText('Selecionar foto do perfil'),
    new File([profileBytes()], 'foto.png', { type: 'image/png' }),
  );
  await user.click(screen.getByRole('button', { name: 'Salvar foto' }));
  await screen.findByRole('alert');
  assert.match(screen.getByRole('alert').textContent!, /Os dados mudaram/);
  assert.equal(state.settings.profilePhotoKey, photoKey);
  assert.ok(screen.getByAltText(/Prévia da nova foto/));
  assert.equal((contact as HTMLInputElement).value, '11988887777');
  assert.equal(screen.queryByText('Foto salva.'), null);
});

void test('remover foto salva referência vazia; desfazer restaura a mesma chave sem upload ou perda de rascunho', async () => {
  state.settings.profilePhotoKey = photoKey;
  state.settings.calendarId = 'agenda-preservada';
  const user = userEvent.setup();
  start();
  await user.type(
    await screen.findByLabelText('Telefone de contato'),
    '11977776666',
  );
  await user.click(screen.getByRole('button', { name: 'Remover foto' }));
  await waitFor(() => assert.equal(state.settings.profilePhotoKey, ''));
  assert.equal(commands[0].payload.profilePhotoKey, '');
  assert.equal(commands[0].payload.calendarId, 'agenda-preservada');
  assert.equal(
    (screen.getByLabelText('Telefone de contato') as HTMLInputElement).value,
    '11977776666',
  );
  await user.click(screen.getByRole('button', { name: 'Desfazer remoção' }));
  await waitFor(() => assert.equal(state.settings.profilePhotoKey, photoKey));
  assert.equal(uploads.length, 0);
  assert.equal(commands.length, 2);
});

void test('imagem inválida ou maior que 2 MB recebe feedback sem upload', async () => {
  const user = userEvent.setup({ applyAccept: false });
  start();
  const input = await screen.findByLabelText('Selecionar foto do perfil');
  await user.upload(
    input,
    new File(['<svg/>'], 'x.svg', { type: 'image/svg+xml' }),
  );
  assert.match((await screen.findByRole('alert')).textContent!, /SVG/);
  await user.upload(
    input,
    new File([new Uint8Array(2 * 1024 * 1024 + 1)], 'x.png', {
      type: 'image/png',
    }),
  );
  assert.match((await screen.findByRole('alert')).textContent!, /2 MB/);
  assert.equal(uploads.length, 0);
  assert.equal(screen.queryByRole('button', { name: 'Salvar foto' }), null);
});

void test('falha no save mantém os valores para revisão e permite nova tentativa explícita', async () => {
  settingsError = 409;
  const user = userEvent.setup();
  start();
  const email = await screen.findByLabelText('E-mail de contato');
  await user.type(email, 'revisar@example.test');
  await user.click(screen.getByRole('button', { name: 'Salvar preferências' }));
  await waitFor(() =>
    assert.ok(
      screen
        .getAllByRole('alert')
        .some((el) => el.textContent?.includes('Conflito de edição')),
    ),
  );
  assert.equal((email as HTMLInputElement).value, 'revisar@example.test');
  assert.equal(state.settings.profileEmail, undefined);
  settingsError = 0;
  await user.click(screen.getByRole('button', { name: 'Salvar preferências' }));
  await waitFor(() =>
    assert.equal(state.settings.profileEmail, 'revisar@example.test'),
  );
});
