'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { today } from '@/lib/helpers';
import {
  isProspectingArchived,
  isNetworkProspectingOpportunity,
  previewProspectingControl,
  PROSPECTING_CONTROL_LIMIT,
} from '@/lib/prospecting-controls';
import type {
  ProspectingControlMode,
  ProspectingControlPreview,
  ProspectingControlScope,
} from '@/lib/prospecting-controls';
import type { AppState } from '@/lib/types';
import { ArchiveRestore, ChevronDown, RotateCcw } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { Btn, CheckField, Field } from './ui';
import { useWorkspace } from './workspace';
import './prospecting-controls.css';

export interface ProspectingControlRequest {
  mode: ProspectingControlMode;
  scope: ProspectingControlScope;
  opportunityIds: string[];
}

const titles: Record<ProspectingControlMode, string> = {
  remove: 'Remover da prospecção',
  restore: 'Restaurar na prospecção',
  conversations: 'Reiniciar conversas',
  deals: 'Reiniciar negócios da prospecção',
};

function signature(preview: ProspectingControlPreview) {
  return JSON.stringify([
    [...preview.opportunityIds].sort(),
    preview.interactionCount,
    preview.companyCount,
    preview.preservedCount,
  ]);
}

function ControlDialog({
  state,
  request,
  onClose,
  onComplete,
}: {
  state: AppState;
  request: ProspectingControlRequest;
  onClose: () => void;
  onComplete: () => void;
}) {
  const { run, busy, mutationError } = useWorkspace();
  const [scope, setScope] = useState(request.scope);
  const [preview, setPreview] = useState(() =>
    previewProspectingControl(
      state,
      request.mode,
      request.scope,
      request.opportunityIds,
    ),
  );
  const [confirmation, setConfirmation] = useState('');
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const submitting = useRef(false);
  const hintId = useId();
  const previewId = useId();
  const { mode } = request;
  const reset = mode === 'conversations' || mode === 'deals';
  const current = previewProspectingControl(
    state,
    mode,
    scope,
    request.opportunityIds,
  );
  const changed = signature(current) !== signature(preview);
  const tooMany = preview.opportunityCount > PROSPECTING_CONTROL_LIMIT;
  const locked = busy || pending;
  const justCard =
    !reset &&
    scope === 'selected' &&
    preview.opportunityCount === 1 &&
    request.opportunityIds.length === 1;
  const invalid =
    locked ||
    changed ||
    tooMany ||
    !preview.opportunityCount ||
    (!justCard && confirmation.trim() !== preview.confirmation);
  const refreshPreview = (nextScope: ProspectingControlScope = scope) => {
    setScope(nextScope);
    setPreview(
      previewProspectingControl(state, mode, nextScope, request.opportunityIds),
    );
    setConfirmation('');
    setFailed(false);
  };
  const single =
    preview.opportunityCount === 1
      ? state.opportunities.find((o) => o.id === preview.opportunityIds[0])
      : undefined;
  const company =
    single && state.companies.find((c) => c.id === single.companyId);
  const names = preview.opportunityIds.map((id) => {
    const o = state.opportunities.find((item) => item.id === id);
    if (!o) return 'Negócio indisponível · atualize a prévia';
    return `${state.companies.find((c) => c.id === o.companyId)?.name || 'Cadastro'} · ${o.title}`;
  });
  return (
    <Dialog
      open
      onOpenChange={(next) => {
        if (!next && !locked) onClose();
      }}
    >
      <DialogContent
        className="prospecting-control-dialog"
        showCloseButton={false}
      >
        <DialogHeader>
          <DialogTitle>
            {justCard
              ? mode === 'remove'
                ? 'Retirar este card?'
                : 'Restaurar este card?'
              : titles[mode]}
          </DialogTitle>
          <DialogDescription>
            {mode === 'conversations'
              ? 'Desfaça os registros de abordagem deste ciclo e prepare uma nova cadência manual.'
              : mode === 'restore'
                ? 'Recupere os mesmos negócios, com seus cadastros e histórico originais.'
                : 'Retire negócios somente da fila de prospecção. Você poderá restaurá-los em Removidos da prospecção.'}
          </DialogDescription>
        </DialogHeader>
        <form
          className="prospecting-control-form"
          onSubmit={async (event) => {
            event.preventDefault();
            if (invalid || submitting.current) return;
            submitting.current = true;
            setPending(true);
            setFailed(false);
            try {
              const success = await run(
                reset ? 'prospecting.reset' : 'prospecting.remove',
                {
                  scope,
                  opportunityIds: preview.opportunityIds,
                  confirmation: justCard
                    ? preview.confirmation
                    : confirmation.trim(),
                  date: today(),
                  ...(reset ? { target: mode } : { operation: mode }),
                },
                mode === 'restore'
                  ? 'Negócios restaurados na prospecção.'
                  : mode === 'conversations'
                    ? 'Conversas reiniciadas. Notas e histórico preservados.'
                    : 'Negócios removidos da prospecção. Cadastros preservados.',
              );
              if (success) onComplete();
              else setFailed(true);
            } finally {
              submitting.current = false;
              setPending(false);
            }
          }}
        >
          {reset && (
            <fieldset className="prospecting-control-scope" disabled={locked}>
              <legend>Quais negócios?</legend>
              <label>
                <input
                  type="radio"
                  name="prospecting-scope"
                  value="selected"
                  checked={scope === 'selected'}
                  onChange={() => refreshPreview('selected')}
                />
                Selecionados ({request.opportunityIds.length})
              </label>
              <label>
                <input
                  type="radio"
                  name="prospecting-scope"
                  value="area"
                  checked={scope === 'area'}
                  onChange={() => refreshPreview('area')}
                />
                Toda a área de prospecção (ignora filtros da tela)
              </label>
            </fieldset>
          )}
          {justCard ? (
            <div className="prospecting-control-preview" id={previewId}>
              <strong>{company?.name}</strong>
              <span>{single?.title}</span>
              <p>
                O cadastro em Leads e o histórico de conversas continuam
                disponíveis.
              </p>
            </div>
          ) : (
            <div
              className="prospecting-control-preview"
              id={previewId}
              aria-live="polite"
              aria-atomic="true"
            >
              <strong>
                {preview.opportunityCount}{' '}
                {preview.opportunityCount === 1
                  ? 'negócio afetado'
                  : 'negócios afetados'}{' '}
                · {preview.companyCount}{' '}
                {preview.companyCount === 1
                  ? 'cadastro preservado'
                  : 'cadastros preservados'}
              </strong>
              {names.length === 1 && <span>{names[0]}</span>}
              {mode === 'conversations' ? (
                <p>
                  {preview.interactionCount} interações de contato, resposta ou
                  aquecimento serão marcadas como desfeitas. As tentativas zeram
                  e a conversa volta à etapa Aquecer, sem data agendada. Notas e
                  registros desfeitos continuam no histórico do lead.
                </p>
              ) : (
                <p>
                  {mode === 'restore'
                    ? 'A situação anterior de cada negócio será mantida. O consentimento de contato não muda.'
                    : 'Os negócios sairão da fila, sem excluir oportunidades, cadastros ou interações. A restauração recupera o mesmo negócio com seu histórico.'}
                </p>
              )}
              {!!preview.preservedCount && reset && (
                <p>
                  {preview.preservedCount} negócios ficam fora do reinício:
                  removidos, arquivados, contatos marcados Não contatar,
                  encerrados ou cadastros com vendas e projetos.
                </p>
              )}
              <p>
                Vendas, financeiro, projetos e leads importados do Maps
                permanecem preservados.
              </p>
            </div>
          )}
          {names.length > 1 && (
            <details className="prospecting-control-names">
              <summary>Conferir os {names.length} negócios afetados</summary>
              <ul>
                {names.map((name, index) => (
                  <li key={preview.opportunityIds[index]}>{name}</li>
                ))}
              </ul>
            </details>
          )}
          {changed && (
            <div className="prospecting-control-feedback" role="alert">
              <p>
                A seleção mudou desde a prévia. Atualize as contagens e confirme
                novamente.
              </p>
              <Btn
                type="button"
                small
                disabled={locked}
                onClick={() => refreshPreview()}
              >
                Atualizar prévia
              </Btn>
            </div>
          )}
          {tooMany && (
            <p role="alert">
              O limite é {PROSPECTING_CONTROL_LIMIT} negócios por vez. Feche
              esta janela e escolha uma seleção menor.
            </p>
          )}
          {!preview.opportunityCount && (
            <output>
              Nenhum negócio elegível neste escopo. Selecione negócios na fila
              ou escolha toda a área.
            </output>
          )}
          {!justCard && (
            <>
              <p className="prospecting-control-hint" id={hintId}>
                Para confirmar{' '}
                {scope === 'area' ? 'toda a área' : 'esta seleção'}, digite{' '}
                <strong>{preview.confirmation}</strong>.
              </p>
              <Field
                label="Confirmação da operação"
                value={confirmation}
                onChange={setConfirmation}
                required
                disabled={
                  locked || changed || tooMany || !preview.opportunityCount
                }
                autoComplete="off"
                spellCheck={false}
                maxLength={100}
                aria-describedby={`${hintId} ${previewId}`}
              />
            </>
          )}
          {failed && (
            <p role="alert" className="prospecting-control-feedback">
              {mutationError ||
                'Não foi possível concluir. Confira a prévia e tente novamente.'}
            </p>
          )}
          <div className="prospecting-control-actions">
            <Btn type="button" disabled={locked} onClick={onClose}>
              Cancelar
            </Btn>
            <Btn
              type="submit"
              kind={justCard || mode === 'restore' ? 'primary' : 'danger'}
              disabled={invalid}
            >
              {pending
                ? 'Salvando...'
                : justCard
                  ? mode === 'remove'
                    ? 'Retirar card'
                    : 'Restaurar card'
                  : titles[mode]}
            </Btn>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ProspectingControls({
  state,
  selectedIds,
  visibleIds,
  onSelectionChange,
  request,
  onRequest,
}: {
  state: AppState;
  selectedIds: string[];
  visibleIds: string[];
  onSelectionChange: (ids: string[]) => void;
  request: ProspectingControlRequest | null;
  onRequest: (request: ProspectingControlRequest | null) => void;
}) {
  const { busy } = useWorkspace();
  const [recoveryQuery, setRecoveryQuery] = useState('');
  const removed = state.opportunities.filter(
    (o) =>
      isNetworkProspectingOpportunity(
        o,
        state.companies.find((c) => c.id === o.companyId),
      ) &&
      isProspectingArchived(o) &&
      state.companies.some((c) => c.id === o.companyId && !c.deletedAt),
  );
  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
  return (
    <>
      <div className="prospecting-controls">
        <div className="prospecting-selection">
          <CheckField
            label={`Selecionar exibidos (${visibleIds.length})`}
            checked={allVisibleSelected}
            disabled={busy || !visibleIds.length}
            onChange={(checked) =>
              onSelectionChange(
                checked
                  ? [...new Set([...selectedIds, ...visibleIds])]
                  : selectedIds.filter((id) => !visibleIds.includes(id)),
              )
            }
          />
          <span>{selectedIds.length} selecionados</span>
          {!!selectedIds.length && (
            <>
              <Btn
                small
                disabled={busy}
                onClick={() =>
                  onRequest({
                    mode: 'remove',
                    scope: 'selected',
                    opportunityIds: [...selectedIds],
                  })
                }
              >
                Retirar selecionados
              </Btn>
              <Btn small disabled={busy} onClick={() => onSelectionChange([])}>
                Limpar seleção
              </Btn>
            </>
          )}
        </div>
        <details className="prospecting-reset-menu">
          <summary>
            <RotateCcw size={15} aria-hidden="true" />
            Reiniciar prospecção
            <ChevronDown size={14} aria-hidden="true" />
          </summary>
          <div>
            <Btn
              small
              disabled={busy}
              onClick={() =>
                onRequest({
                  mode: 'conversations',
                  scope: 'selected',
                  opportunityIds: [...selectedIds],
                })
              }
            >
              Reiniciar conversas
            </Btn>
            <p>Desfazer abordagens do ciclo e voltar à preparação.</p>
            <Btn
              small
              disabled={busy}
              onClick={() =>
                onRequest({
                  mode: 'deals',
                  scope: 'selected',
                  opportunityIds: [...selectedIds],
                })
              }
            >
              Reiniciar negócios
            </Btn>
            <p>Limpar a fila com restauração, preservando os cadastros.</p>
          </div>
        </details>
      </div>
      {!!removed.length && (
        <details className="prospecting-recovery panel">
          <summary>
            <ArchiveRestore size={16} aria-hidden="true" />
            Removidos da prospecção ({removed.length})
          </summary>
          <p>
            Os cadastros continuam em Leads. Restaurar recupera o mesmo negócio
            e seu histórico.
          </p>
          <Field
            label="Buscar removidos"
            value={recoveryQuery}
            onChange={setRecoveryQuery}
          />
          <ul>
            {removed
              .filter((o) => {
                const company = state.companies.find(
                  (c) => c.id === o.companyId,
                )!;
                return `${company.name} ${o.title}`
                  .toLowerCase()
                  .includes(recoveryQuery.toLowerCase());
              })
              .map((o) => {
                const company = state.companies.find(
                  (c) => c.id === o.companyId,
                )!;
                return (
                  <li key={o.id}>
                    <span>
                      <strong>{company.name}</strong>
                      <small>
                        {o.title}
                        {company.archived
                          ? ' · Cadastro arquivado em Leads'
                          : ''}
                      </small>
                    </span>
                    <Btn
                      small
                      disabled={busy || company.archived}
                      onClick={() =>
                        onRequest({
                          mode: 'restore',
                          scope: 'selected',
                          opportunityIds: [o.id],
                        })
                      }
                    >
                      Restaurar
                    </Btn>
                  </li>
                );
              })}
          </ul>
        </details>
      )}
      {request && (
        <ControlDialog
          state={state}
          request={request}
          onClose={() => onRequest(null)}
          onComplete={() => {
            onSelectionChange([]);
            onRequest(null);
          }}
        />
      )}
    </>
  );
}
