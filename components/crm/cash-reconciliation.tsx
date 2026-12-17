'use client';
import { useState } from 'react';
import { cash, cents, money, today } from '@/lib/helpers';
import { CheckField, Field, FormActions } from './ui';
import { useWorkspace } from './workspace';

export function CashReconciliationForm({ onClose }: { onClose: () => void }) {
  const { snapshot, run, busy } = useWorkspace();
  const available = cash(snapshot!.state);
  const [tools, setTools] = useState('1000');
  const [date, setDate] = useState(today());
  const [confirmed, setConfirmed] = useState(false);
  const toolsAmount = cents(tools);
  return <form onSubmit={async event => {
    event.preventDefault();
    if (confirmed && await run('cash.reconcile-withdrawals', { toolsAmount, expectedCash: available, date, account: 'Principal', confirmation: 'REGISTRAR RETIRADAS' }, 'Ferramentas e retirada pessoal registradas; caixa conciliado.')) onClose();
  }}>
    <p className="form-note">Registre gastos e retiradas que já aconteceram. Esta operação atualiza o controle da Gobime e não movimenta dinheiro no banco.</p>
    <div className="panel" style={{ padding: 16, marginBottom: 16 }}>
      <p>Saldo registrado: <strong>{money(available)}</strong></p>
      <p>Ferramentas já pagas: <strong>{money(Number.isFinite(toolsAmount) ? toolsAmount : 0)}</strong></p>
      <p>Retirada para uso pessoal: <strong>{money(Math.max(0, available - (toolsAmount || 0)))}</strong></p>
      <p>Saldo da empresa após o registro: <strong>{money(0)}</strong></p>
    </div>
    <Field label="Ferramentas já pagas (R$) *" type="number" min="0" max={Math.max(0, available / 100)} step="0.01" value={tools} onChange={setTools} required />
    <Field label="Data do registro de conciliação *" type="date" max={today()} value={date} onChange={setDate} required />
    <p className="form-note">Ferramentas entram como despesa paga. O restante entra como retirada pessoal, sem reduzir a receita de vendas. Os lançamentos ficam no histórico e podem ser corrigidos depois.</p>
    <CheckField label="Os valores já foram gastos ou retirados e desejo registrar a conciliação" checked={confirmed} onChange={setConfirmed} />
    <FormActions busy={busy} onClose={onClose} invalid={!confirmed || available <= 0 || !Number.isFinite(toolsAmount) || toolsAmount < 0 || toolsAmount > available} label="Registrar e zerar caixa" />
  </form>;
}
