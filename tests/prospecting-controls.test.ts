import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyCommand, assertIntegrity } from '../lib/domain.ts';
import { missionCount } from '../lib/helpers.ts';
import { prospectingQueues } from '../lib/operations.ts';
import {
  applyProspectingControl,
  isProspectingArchived,
  previewProspectingControl,
  PROSPECTING_CONTROL_LIMIT,
} from '../lib/prospecting-controls.ts';
import type {
  ProspectingControlMode,
  ProspectingControlScope,
} from '../lib/prospecting-controls.ts';
import { emptyState, normalizeState, seedState } from '../lib/seed.ts';
import type {
  AppState,
  Company,
  Interaction,
  Opportunity,
} from '../lib/types.ts';

const date = '2026-12-09';
function fixture(count = 2): AppState {
  const state = emptyState();
  for (let index = 0; index < count; index++) {
    const company: Company = {
      id: `company-${index}`,
      name: `Lead ${index}`,
      contact: 'Decisor',
      role: 'Dono / decisor',
      niche: 'Serviços',
      city: 'São Paulo',
      phone: `1190000000${index}`,
      email: '',
      instagram: '',
      website: '',
      source: index === 0 ? 'Google Maps' : 'Instagram',
      notes: 'Anotação permanente do lead',
      color: 'green',
      archived: false,
      optOut: false,
      createdAt: date,
    };
    const opportunity: Opportunity = {
      id: `opp-${index}`,
      companyId: company.id,
      title: 'Site',
      value: 10000,
      origin: 'prospecting',
      stage: 'Em contato',
      nextAction: 'Retornar com contexto',
      nextDate: date,
      cadenceStep: 4,
      cadenceStatus: 'active',
      attempts: 2,
      conversationStatus: 'Já chamei',
      createdAt: date,
    };
    state.companies.push(company);
    state.opportunities.push(opportunity);
    for (const kind of ['contact', 'response', 'warmup', 'note'] as const) {
      const interaction: Interaction = {
        id: `interaction-${index}-${kind}`,
        companyId: company.id,
        opportunityId: opportunity.id,
        kind,
        channel: index === 0 ? 'Instagram' : 'X',
        date,
        note: `Histórico original ${kind}`,
        countsMission: kind === 'contact',
        voided: false,
        createdAt: `${date}T12:00:00Z`,
      };
      state.interactions.push(interaction);
    }
  }
  return state;
}

function payload(
  state: AppState,
  mode: ProspectingControlMode,
  scope: ProspectingControlScope = 'selected',
  ids = ['opp-0'],
) {
  const preview = previewProspectingControl(state, mode, scope, ids);
  return {
    scope,
    opportunityIds: scope === 'area' ? preview.opportunityIds : ids,
    confirmation: preview.confirmation,
    date,
    ...(mode === 'remove' || mode === 'restore'
      ? { operation: mode }
      : { target: mode }),
  };
}
function command(mode: ProspectingControlMode) {
  return mode === 'remove' || mode === 'restore'
    ? 'prospecting.remove'
    : 'prospecting.reset';
}
function assertAtomicFailure(
  state: AppState,
  type: string,
  raw: Record<string, unknown>,
  expected = /./,
) {
  const before = structuredClone(state);
  assert.throws(
    () => applyProspectingControl(state, type, raw),
    (error: unknown) => {
      assert.ok(error instanceof Error);
      assert.match(error.message, expected);
      assert.equal((error as Error & { status?: number }).status, 400);
      return true;
    },
  );
  assert.deepEqual(
    state,
    before,
    'nenhum registro pode mudar se uma validação falhar',
  );
}

void test('prévia é pura, conta negócios/cadastros/interações e diferencia confirmação de toda a área', () => {
  const state = fixture();
  const before = structuredClone(state);
  const selected = previewProspectingControl(
    state,
    'conversations',
    'selected',
    ['opp-0'],
  );
  assert.equal(selected.opportunityCount, 1);
  assert.equal(selected.companyCount, 1);
  assert.equal(selected.interactionCount, 3);
  assert.equal(selected.confirmation, 'REINICIAR CONVERSAS');
  const area = previewProspectingControl(state, 'conversations', 'area');
  assert.equal(area.opportunityCount, 2);
  assert.equal(area.interactionCount, 6);
  assert.equal(area.confirmation, 'REINICIAR CONVERSAS DA ÁREA');
  assert.deepEqual(state, before);
});

void test('qualquer controle sem a frase específica falha antes de alterar o estado', () => {
  for (const mode of ['remove', 'restore', 'conversations', 'deals'] as const) {
    const state = fixture();
    if (mode === 'restore') state.opportunities[0].prospectingArchivedAt = date;
    for (const confirmation of [
      undefined,
      true,
      '',
      'sim',
      'REINICIAR CONVERSAS DA ÁREA',
    ]) {
      assertAtomicFailure(
        state,
        command(mode),
        { ...payload(state, mode), confirmation },
        /Confirme/,
      );
    }
  }
});

void test('comando, escolha de ação, escopo, IDs e data são validados atomicamente', () => {
  const state = fixture();
  const valid = payload(state, 'conversations');
  assertAtomicFailure(state, 'prospecting.delete', valid, /desconhecido/);
  assertAtomicFailure(
    state,
    'prospecting.reset',
    { ...valid, target: 'all' },
    /Escolha/,
  );
  assertAtomicFailure(
    state,
    'prospecting.remove',
    { ...valid, operation: 'delete' },
    /Escolha/,
  );
  for (const scope of [undefined, 'all', '', true])
    assertAtomicFailure(
      state,
      'prospecting.reset',
      { ...valid, scope },
      /Escolha/,
    );
  for (const opportunityIds of [
    undefined,
    null,
    'opp-0',
    [],
    [''],
    [1],
    [' opp-0'],
    ['opp-0', 'opp-0'],
    ['x'.repeat(201)],
  ])
    assertAtomicFailure(state, 'prospecting.reset', {
      ...valid,
      opportunityIds,
    });
  for (const invalidDate of [
    undefined,
    '',
    '2026-02-30',
    '2026-13-01',
    '09/12/2026',
  ])
    assertAtomicFailure(
      state,
      'prospecting.reset',
      { ...valid, date: invalidDate },
      /data válida/,
    );
});

void test('seleção mista com ID desconhecido, venda direta ou cadastro ausente nunca muda o primeiro negócio', () => {
  const state = fixture();
  assertAtomicFailure(
    state,
    'prospecting.reset',
    {
      ...payload(state, 'conversations'),
      opportunityIds: ['opp-0', 'missing'],
    },
    /não foi encontrado/,
  );
  state.opportunities[1].origin = 'direct';
  assertAtomicFailure(
    state,
    'prospecting.reset',
    payload(state, 'conversations', 'selected', ['opp-0', 'opp-1']),
    /protegido/,
  );
  state.opportunities[1].origin = 'prospecting';
  state.opportunities[1].companyId = 'missing-company';
  assertAtomicFailure(
    state,
    'prospecting.reset',
    payload(state, 'conversations', 'selected', ['opp-0', 'opp-1']),
    /protegido/,
  );
});

void test('identificadores duplicados no estado e interação com empresa incompatível falham sem alterações parciais', () => {
  const state = fixture();
  state.opportunities.push({ ...state.opportunities[0] });
  assertAtomicFailure(
    state,
    'prospecting.reset',
    payload(state, 'conversations'),
    /duplicado/,
  );
  state.opportunities.pop();
  state.companies.push({ ...state.companies[0] });
  assertAtomicFailure(
    state,
    'prospecting.reset',
    payload(state, 'conversations'),
    /inválido/,
  );
  state.companies.pop();
  state.interactions.find((i) => i.id === 'interaction-0-response')!.companyId =
    'company-1';
  assertAtomicFailure(
    state,
    'prospecting.reset',
    payload(state, 'conversations'),
    /incompatível/,
  );
});

void test('reinício seletivo desfaz contato/resposta/aquecimento, preserva notas/histórico e não duplica contatos', () => {
  const state = fixture();
  const before = structuredClone(state);
  state.interactions.push({
    ...state.interactions[0],
    id: 'already-voided',
    voided: true,
  });
  const historical = structuredClone(state.interactions);
  const result = applyProspectingControl(
    state,
    'prospecting.reset',
    payload(state, 'conversations'),
  );
  assert.equal(result.entityId, 'opp-0');
  assert.match(result.detail, /3 interação/);
  assert.equal(state.opportunities[0].stage, 'Novo');
  assert.equal(state.opportunities[0].attempts, 0);
  assert.equal(state.opportunities[0].cadenceStep, 0);
  assert.equal(state.opportunities[0].conversationStatus, '');
  assert.equal(state.opportunities[0].cadenceStatus, 'inactive');
  assert.equal(state.opportunities[0].nextDate, '');
  assert.ok(state.opportunities[0].nextAction);
  assert.deepEqual(state.opportunities[1], before.opportunities[1]);
  assert.deepEqual(state.companies, before.companies);
  assert.equal(state.interactions.length, historical.length);
  for (const original of historical) {
    const current = state.interactions.find((i) => i.id === original.id)!;
    const affected =
      original.opportunityId === 'opp-0' && original.kind !== 'note';
    assert.deepEqual(current, {
      ...original,
      voided: affected || original.voided,
    });
  }
  assert.equal(missionCount(state, date), 1);
  const queues = prospectingQueues(state, date);
  assert.deepEqual(
    queues.initial.map((o) => o.id),
    ['opp-0'],
  );
  assert.deepEqual(
    queues.called.map((o) => o.id),
    ['opp-1'],
  );
  assert.equal(
    new Set([...queues.initial, ...queues.called].map((o) => o.id)).size,
    2,
  );
  applyProspectingControl(
    state,
    'prospecting.reset',
    payload(state, 'conversations'),
  );
  assert.equal(
    state.interactions.length,
    historical.length,
    'reiniciar novamente não recria contatos',
  );
});

void test('reset de área requer a mesma prévia completa e rejeita subconjunto ou inclusão nova', () => {
  const state = fixture();
  const originalPreview = payload(state, 'conversations', 'area');
  assertAtomicFailure(
    state,
    'prospecting.reset',
    { ...originalPreview, opportunityIds: ['opp-0'] },
    /área mudou/,
  );
  assertAtomicFailure(
    state,
    'prospecting.reset',
    { ...originalPreview, confirmation: 'REINICIAR CONVERSAS' },
    /Confirme/,
  );
  state.opportunities.push({ ...state.opportunities[0], id: 'new-opp' });
  assertAtomicFailure(
    state,
    'prospecting.reset',
    originalPreview,
    /área mudou/,
  );
  const fresh = payload(state, 'conversations', 'area');
  applyProspectingControl(state, 'prospecting.reset', fresh);
  assert.ok(state.opportunities.every((o) => o.attempts === 0));
  assert.ok(
    state.interactions.filter((i) => i.kind !== 'note').every((i) => i.voided),
  );
});

void test('opt-out, arquivados, lixeira, ganhos, clientes fechados e perdidos ficam protegidos de ambos os reinícios', () => {
  const protectors: ((state: AppState) => void)[] = [
    (s) => {
      s.companies[1].optOut = true;
    },
    (s) => {
      s.companies[1].archived = true;
    },
    (s) => {
      s.companies[1].deletedAt = date;
    },
    (s) => {
      s.opportunities[1].prospectingArchivedAt = date;
    },
    (s) => {
      s.opportunities[1].stage = 'Ganho';
    },
    (s) => {
      s.opportunities[1].conversationStatus = 'Cliente fechou';
    },
    (s) => {
      s.opportunities[1].stage = 'Perdido';
    },
  ];
  for (const protect of protectors) {
    for (const mode of ['conversations', 'deals'] as const) {
      const state = fixture();
      protect(state);
      const before = structuredClone(state);
      const preview = previewProspectingControl(state, mode, 'area');
      assert.deepEqual(preview.opportunityIds, ['opp-0']);
      assert.equal(preview.preservedCount, 1);
      assertAtomicFailure(
        state,
        'prospecting.reset',
        payload(state, mode, 'selected', ['opp-0', 'opp-1']),
        /protegido/,
      );
      applyProspectingControl(
        state,
        'prospecting.reset',
        payload(state, mode, 'area'),
      );
      assert.deepEqual(state.opportunities[1], before.opportunities[1]);
      assert.deepEqual(state.companies, before.companies);
      assert.deepEqual(
        state.interactions.filter((i) => i.opportunityId === 'opp-1'),
        before.interactions.filter((i) => i.opportunityId === 'opp-1'),
      );
    }
  }
});

void test('vendas mesmo canceladas ou na lixeira, projetos e referências preservam clientes contra reinício', () => {
  for (const mode of ['conversations', 'deals'] as const) {
    for (const status of ['active', 'cancelled'] as const) {
      const state = fixture(3);
      const sample = seedState();
      state.sales = [
        {
          ...sample.sales[0],
          id: 'sold',
          opportunityId: 'opp-1',
          companyId: 'company-1',
          status,
          deletedAt: status === 'cancelled' ? date : undefined,
        },
      ];
      state.projects = [
        {
          ...sample.projects[0],
          id: 'project',
          companyId: 'company-2',
          saleId: 'sold',
        },
      ];
      state.invoices = [
        {
          ...sample.invoices[0],
          id: 'invoice',
          saleId: 'sold',
          companyId: 'company-1',
        },
      ];
      state.payments = [{ ...sample.payments[0], targetId: 'invoice' }];
      state.attachments = [
        {
          id: 'file',
          entityId: 'company-1',
          name: 'Contrato',
          type: 'text/plain',
          size: 3,
          date,
        },
      ];
      const before = structuredClone(state);
      assert.deepEqual(
        previewProspectingControl(state, mode, 'area').opportunityIds,
        ['opp-0'],
      );
      applyProspectingControl(
        state,
        command(mode),
        payload(state, mode, 'area'),
      );
      for (const key of [
        'companies',
        'sales',
        'projects',
        'invoices',
        'payments',
        'attachments',
        'audit',
      ] as const)
        assert.deepEqual(state[key], before[key]);
      assert.deepEqual(
        state.opportunities.slice(1),
        before.opportunities.slice(1),
      );
      assert.deepEqual(
        state.interactions.filter((i) => i.opportunityId !== 'opp-0'),
        before.interactions.filter((i) => i.opportunityId !== 'opp-0'),
      );
    }
  }
});

void test('remoção só arquiva a oportunidade e restauração recupera os mesmos IDs e histórico após normalização', () => {
  let state = fixture();
  const original = structuredClone(state);
  const result = applyProspectingControl(
    state,
    'prospecting.remove',
    payload(state, 'remove'),
  );
  assert.equal(result.entityId, 'opp-0');
  assert.equal(state.opportunities[0].prospectingArchivedAt, date);
  assert.ok(isProspectingArchived(state.opportunities[0]));
  assert.deepEqual(state.companies, original.companies);
  assert.deepEqual(state.interactions, original.interactions);
  assert.deepEqual(
    prospectingQueues(state, date).called.map((o) => o.id),
    ['opp-1'],
  );
  assert.ok(!prospectingQueues(state, date).due.some((o) => o.id === 'opp-0'));
  state = normalizeState(state);
  assert.ok(isProspectingArchived(state.opportunities[0]));
  applyProspectingControl(
    state,
    'prospecting.remove',
    payload(state, 'restore'),
  );
  assert.deepEqual(state.opportunities, original.opportunities);
  assert.deepEqual(state.companies, original.companies);
  assert.deepEqual(state.interactions, original.interactions);
  assert.equal(prospectingQueues(state, date).called.length, 2);
});

void test('restaurar remoção conserva opt-out e estágio encerrado sem agendar ou reabrir negócio', () => {
  const state = fixture();
  state.companies[0].optOut = true;
  state.opportunities[0].stage = 'Ganho';
  state.opportunities[0].conversationStatus = 'Cliente fechou';
  state.opportunities[0].cadenceStatus = 'completed';
  state.opportunities[0].nextDate = '';
  const before = structuredClone(state);
  applyProspectingControl(
    state,
    'prospecting.remove',
    payload(state, 'remove'),
  );
  applyProspectingControl(
    state,
    'prospecting.remove',
    payload(state, 'restore'),
  );
  assert.deepEqual(state, before);
  assert.ok(!prospectingQueues(state, date).due.some((o) => o.id === 'opp-0'));
});

void test('reiniciar negócios limpa só a fila e preserva lead Maps, interações, notas e toda referência', () => {
  const state = fixture();
  const before = structuredClone(state);
  applyProspectingControl(
    state,
    'prospecting.reset',
    payload(state, 'deals', 'area'),
  );
  assert.equal(prospectingQueues(state, date).called.length, 0);
  assert.equal(prospectingQueues(state, date).due.length, 0);
  assert.deepEqual(state.companies, before.companies);
  assert.deepEqual(state.interactions, before.interactions);
  assert.equal(state.companies[0].source, 'Google Maps');
  assert.equal(state.companies[0].deletedAt, undefined);
  assert.equal(state.opportunities.length, before.opportunities.length);
  for (const o of state.opportunities) {
    const { prospectingArchivedAt, ...originalFields } = o;
    assert.equal(prospectingArchivedAt, date);
    assert.deepEqual(
      originalFields,
      before.opportunities.find((item) => item.id === o.id),
    );
  }
  assertIntegrity(state);
});

void test('limite 500 é aplicado à seleção e ao conjunto completo da área, sem mutação parcial', () => {
  const state = fixture(1);
  const base = state.opportunities[0];
  state.opportunities = Array.from(
    { length: PROSPECTING_CONTROL_LIMIT + 1 },
    (_, index) => ({ ...base, id: `opp-${index}` }),
  );
  const tooLarge = payload(state, 'deals', 'area');
  assertAtomicFailure(state, 'prospecting.reset', tooLarge, /500/);
  assertAtomicFailure(
    state,
    'prospecting.reset',
    { ...tooLarge, opportunityIds: tooLarge.opportunityIds.slice(0, 500) },
    /500/,
  );
  state.opportunities.pop();
  const accepted = payload(state, 'deals', 'area');
  assert.equal(accepted.opportunityIds.length, 500);
  applyProspectingControl(state, 'prospecting.reset', accepted);
  assert.ok(state.opportunities.every(isProspectingArchived));
  assert.equal(
    state.companies.length,
    1,
    'operações em lote não duplicam cadastros',
  );
});

void test('restauração sem remoção e reset sem negócios elegíveis falham atomicamente', () => {
  const state = fixture(1);
  assertAtomicFailure(
    state,
    'prospecting.remove',
    payload(state, 'restore'),
    /protegido/,
  );
  state.opportunities[0].prospectingArchivedAt = date;
  assertAtomicFailure(
    state,
    'prospecting.reset',
    payload(state, 'conversations', 'area'),
    /1 e 500/,
  );
});

void test('dispatcher integra controles com auditoria padrão e mantém o estado original em erros', () => {
  const original = fixture();
  const before = structuredClone(original);
  const removed = applyCommand(original, {
    type: 'prospecting.remove',
    payload: payload(original, 'remove'),
  });
  assert.deepEqual(original, before);
  assert.ok(isProspectingArchived(removed.opportunities[0]));
  assert.equal(removed.audit[0].entityId, 'opp-0');
  assert.match(removed.audit[0].detail, /preservados/);
  const reset = applyCommand(original, {
    type: 'prospecting.reset',
    payload: payload(original, 'conversations', 'area'),
  });
  assert.equal(reset.audit[0].entityId, 'prospecting');
  assert.equal(reset.opportunities[0].attempts, 0);
  assertIntegrity(reset);
  assert.throws(
    () =>
      applyCommand(original, {
        type: 'prospecting.reset',
        payload: { ...payload(original, 'conversations'), confirmation: '' },
      }),
    /Confirme/,
  );
  assert.deepEqual(original, before);
});

void test('leads Maps e legado ficam no cadastro global e fora de remoção e reinício de redes', () => {
  for (const mode of ['remove', 'conversations', 'deals'] as const) {
    const state = fixture(3);
    state.companies.forEach((company) => {
      company.source = 'Google Maps';
    });
    state.opportunities[0].origin = 'maps';
    delete state.opportunities[1].origin;
    state.opportunities[2].origin = 'prospecting';
    const before = structuredClone(state);
    assert.deepEqual(
      previewProspectingControl(state, mode, 'area').opportunityIds,
      ['opp-2'],
    );
    assertAtomicFailure(
      state,
      command(mode),
      payload(state, mode, 'selected', ['opp-0', 'opp-2']),
      /protegido/,
    );
    assertAtomicFailure(
      state,
      command(mode),
      payload(state, mode, 'selected', ['opp-1', 'opp-2']),
      /protegido/,
    );
    applyProspectingControl(state, command(mode), payload(state, mode, 'area'));
    assert.deepEqual(
      state.opportunities.slice(0, 2),
      before.opportunities.slice(0, 2),
    );
    assert.deepEqual(
      state.companies,
      before.companies,
      'as três empresas continuam em Leads sem duplicação',
    );
    assert.deepEqual(
      state.interactions.filter((i) => i.opportunityId !== 'opp-2'),
      before.interactions.filter((i) => i.opportunityId !== 'opp-2'),
    );
    const queues = prospectingQueues(state, date);
    assert.ok(
      [...queues.initial, ...queues.called, ...queues.due].every(
        (o) => o.id === 'opp-2',
      ),
    );
  }
});
