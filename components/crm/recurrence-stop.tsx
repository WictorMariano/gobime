'use client';
import { useState } from 'react';
import type { Sale } from '@/lib/types';
import { balance, money, netPayments, today } from '@/lib/helpers';
import { CheckField, Field, FormActions } from './ui';
import { useWorkspace } from './workspace';

export function RecurrenceStopForm({ sale, onClose }: { sale: Sale; onClose: () => void }) {
  const { snapshot, run, busy } = useWorkspace();
  const [date, setDate] = useState(today());
  const [reason, setReason] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const invoices = snapshot!.state.invoices.filter(invoice => invoice.saleId === sale.id);
  const future = invoices.filter(invoice => invoice.kind === 'recurrence' && !invoice.deletedAt && !invoice.cancelled && invoice.dueDate >= date && netPayments(snapshot!.state, invoice.id) === 0);
  return <form onSubmit={async event => {
    event.preventDefault();
    if (confirmed && await run('sale.recurrence.stop', { id: sale.id, date, reason }, 'Recorrência encerrada; histórico preservado.')) onClose();
  }}>
    <p className="form-note"><strong>{sale.title} · {money(sale.recurringAmount)}/mês</strong></p>
    <p className="form-note">A mensalidade sai do MRR. Cobranças futuras sem recebimentos são canceladas a partir da data informada. Valores já recebidos e dívidas anteriores permanecem registrados. O serviço original e o projeto continuam ativos.</p>
    <div className="form-grid">
      <Field label="Data de encerramento *" type="date" value={date} onChange={setDate} max={today()} required />
      <Field label="Motivo *" value={reason} onChange={setReason} required multiline wide />
    </div>
    <p className="form-note">{future.length} cobranças futuras sem recebimento · {money(future.reduce((sum, invoice) => sum + balance(snapshot!.state, invoice), 0))} serão canceladas.</p>
    <CheckField label="Confirmo o encerramento desta recorrência" checked={confirmed} onChange={setConfirmed} />
    <FormActions busy={busy} invalid={!confirmed || !reason.trim()} onClose={onClose} label="Encerrar recorrência" />
  </form>;
}
