import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

// Keep the UI loader isolated so this regression also runs under npm test.
void test('salvar modelo sem edição não antecipa reajuste à competência selecionada', { timeout: 60000 }, () => {
  const result = spawnSync(process.execPath, [
    '--import', 'tsx',
    '--import', './tests/css-modules-stub.ts',
    '--import', './tests/dom-setup.ts',
    '--input-type=module',
    '--eval', `
      import assert from 'node:assert/strict';
      import React from 'react';
      import { render, screen, cleanup, waitFor } from '@testing-library/react';
      import userEvent from '@testing-library/user-event';
      import { emptyState } from './lib/seed.ts';
      import { applyCommand } from './lib/domain.ts';
      import { fixedExpenseTermsForMonth } from './lib/recurring-expenses.ts';
      import { WorkspaceProvider, useWorkspace } from './components/crm/workspace.tsx';
      import { FixedExpenses } from './components/crm/fixed-expenses.tsx';
      import { closeDom } from './tests/dom-setup.ts';

      let state = emptyState();
      let revision = 0;
      let commands = 0;
      const terms = {
        title: 'Ferramentas QA', category: 'Assinaturas',
        amountCentavos: 10000, dueDay: 10, startMonth: '2032-01', notes: '',
      };
      state.fixedExpenses = [{
        ...terms, id: 'qa', amountCentavos: 23000, active: true,
        createdAt: '2032-01-01T12:00:00Z', issuedMonths: [], pauses: [],
        revisions: [
          { ...terms, fromMonth: '2032-01' },
          { ...terms, amountCentavos: 23000, fromMonth: '2032-04' },
        ],
      }];
      const originalFetch = globalThis.fetch;
      globalThis.fetch = async (_url, init) => {
        if (init?.method === 'POST') {
          state = applyCommand(state, JSON.parse(init.body));
          revision++;
          commands++;
        }
        return Response.json({ state, revision, mode: 'local', protected: false });
      };
      function Probe() {
        const { snapshot } = useWorkspace();
        return snapshot ? React.createElement(FixedExpenses, {
          state: snapshot.state, month: '2032-03', open: () => {},
        }) : null;
      }
      try {
        assert.equal(fixedExpenseTermsForMonth(state.fixedExpenses[0], '2032-03').amountCentavos, 10000);
        render(React.createElement(WorkspaceProvider, null, React.createElement(Probe)));
        await screen.findByText('Ferramentas QA');
        const user = userEvent.setup();
        await user.click(screen.getByRole('button', { name: 'Editar modelo' }));
        await user.click(screen.getByRole('button', { name: 'Salvar despesa fixa' }));
        await waitFor(() => assert.equal(commands, 1));
        assert.equal(
          fixedExpenseTermsForMonth(state.fixedExpenses[0], '2032-03').amountCentavos,
          10000,
          'Salvar sem editar deve preservar R$100 em março; R$230 só vigora desde abril',
        );
        assert.equal(fixedExpenseTermsForMonth(state.fixedExpenses[0], '2032-04').amountCentavos, 23000);
        assert.equal(state.fixedExpenses[0].amountCentavos, 23000);
      } finally {
        cleanup();
        globalThis.fetch = originalFetch;
        closeDom();
      }
    `,
  ], {
    cwd: fileURLToPath(new URL('../', import.meta.url)),
    encoding: 'utf8',
    timeout: 45000,
  });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr || result.stdout);
});
