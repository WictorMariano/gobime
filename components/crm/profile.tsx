'use client';

/* eslint-disable next/no-img-element -- Private images need the session cookie; the selected-file preview uses a local blob URL. */

import { cents, initials } from '@/lib/helpers';
import type { Snapshot } from '@/lib/types';
import {
  Building2,
  Camera,
  Check,
  LoaderCircle,
  RotateCcw,
  Trash2,
  UserRound,
} from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { Btn, CheckField, Field } from './ui';
import { useWorkspace } from './workspace';
import styles from './profile.module.css';

/* eslint-disable jsx-a11y/prefer-tag-over-role -- The same accessible image container supports a raster photo and its text-initials fallback. */
export function ProfileAvatar({
  photoKey,
  name,
  size = 36,
}: {
  photoKey?: string;
  name: string;
  size?: number;
}) {
  const [failedKey, setFailedKey] = useState<string>();
  const dimension = Number.isFinite(size)
    ? Math.max(16, Math.min(size, 160))
    : 36;
  const label = name.trim() || 'Seu perfil';
  return (
    <span
      className={styles.avatar}
      style={{
        width: dimension,
        height: dimension,
        fontSize: dimension * 0.35,
      }}
      role="img"
      aria-label={`Foto de ${label}`}
    >
      {photoKey && failedKey !== photoKey ? (
        <img
          key={photoKey}
          src={'/api/profile/photo?key=' + encodeURIComponent(photoKey)}
          alt=""
          width={dimension}
          height={dimension}
          decoding="async"
          onError={() => setFailedKey(photoKey)}
        />
      ) : (
        <span aria-hidden="true">{initials(label) || '?'}</span>
      )}
    </span>
  );
}
/* eslint-enable jsx-a11y/prefer-tag-over-role */

function ProfilePhotoEditor({
  name,
  disabled,
  onBusy,
}: {
  name: string;
  disabled: boolean;
  onBusy: (busy: boolean) => void;
}) {
  const { snapshot, run, refresh } = useWorkspace();
  const input = useRef<HTMLInputElement>(null);
  const locked = useRef(false);
  const [selected, setSelected] = useState<{ file: File; url: string }>();
  const [working, setWorking] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [removedKey, setRemovedKey] = useState('');
  const [committed, setCommitted] = useState<{
    key: string;
    revision: number;
  }>();
  const helpId = useId();
  const photoKey =
    committed && committed.revision > snapshot!.revision
      ? committed.key
      : snapshot!.state.settings.profilePhotoKey || '';
  const blocked = disabled || working;
  useEffect(
    () => () => {
      if (selected) URL.revokeObjectURL(selected.url);
    },
    [selected],
  );

  const choose = (file?: File) => {
    if (!file || blocked) return;
    setError('');
    setMessage('');
    if (
      !['image/png', 'image/jpeg', 'image/webp'].includes(file.type) ||
      !file.size ||
      file.size > 2 * 1024 * 1024
    ) {
      setError(
        'Escolha uma imagem PNG, JPEG ou WebP de até 2 MB. SVG não é permitido.',
      );
      return;
    }
    try {
      setSelected({ file, url: URL.createObjectURL(file) });
    } catch {
      setError(
        'Não foi possível abrir a prévia. Selecione a imagem novamente.',
      );
    }
  };

  const upload = async () => {
    if (!selected || blocked || locked.current) return;
    locked.current = true;
    setWorking(true);
    onBusy(true);
    setError('');
    setMessage('');
    try {
      const form = new FormData();
      form.set('file', selected.file);
      form.set('revision', String(snapshot!.revision));
      form.set('commandId', crypto.randomUUID());
      const response = await fetch('/api/profile/photo', {
        method: 'POST',
        body: form,
        signal: AbortSignal.timeout(30000),
      });
      const data = (await response.json()) as Snapshot & { error?: string };
      if (!response.ok) {
        if (response.status === 409 || response.status === 401) await refresh();
        throw new Error(
          data.error || 'Não foi possível salvar a foto. Tente novamente.',
        );
      }
      const key = data.state?.settings.profilePhotoKey;
      if (
        !key ||
        !Number.isSafeInteger(data.revision) ||
        data.revision <= snapshot!.revision
      )
        throw new Error(
          'Não foi possível confirmar a foto salva. Recarregue e confira seu perfil.',
        );
      setCommitted({ key, revision: data.revision });
      setSelected(undefined);
      setRemovedKey('');
      setMessage('Foto salva.');
      await refresh();
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'Falha ao enviar a foto. Tente novamente.',
      );
    } finally {
      locked.current = false;
      setWorking(false);
      onBusy(false);
    }
  };

  const changeReference = async (key: string) => {
    if (blocked || locked.current) return;
    locked.current = true;
    setWorking(true);
    onBusy(true);
    setError('');
    setMessage('');
    try {
      const ok = await run(
        'settings.save',
        {
          ...snapshot!.state.settings,
          profilePhotoKey: key,
        },
        key ? 'Foto restaurada.' : 'Foto removida do perfil.',
      );
      if (ok) {
        setRemovedKey(key ? '' : photoKey);
        setCommitted(undefined);
        setSelected(undefined);
        setMessage(
          key
            ? 'Foto restaurada.'
            : 'Foto removida. Você pode desfazer esta alteração.',
        );
      } else {
        setError(
          'A alteração não foi salva. Confira a mensagem e tente novamente.',
        );
      }
    } finally {
      locked.current = false;
      setWorking(false);
      onBusy(false);
    }
  };

  return (
    <div className={styles.photoEditor} aria-busy={working}>
      <div className={styles.photoPreview}>
        {selected ? (
          <img
            className={styles.previewImage}
            src={selected.url}
            alt={`Prévia da nova foto de ${name || 'seu perfil'}`}
            width={88}
            height={88}
            onError={() => {
              setSelected(undefined);
              setError(
                'Não foi possível abrir esta imagem. Escolha outro PNG, JPEG ou WebP.',
              );
            }}
          />
        ) : (
          <ProfileAvatar photoKey={photoKey} name={name} size={88} />
        )}
      </div>
      <div className={styles.photoControls}>
        <strong>{selected ? 'Prévia da nova foto' : 'Foto do perfil'}</strong>
        <p id={helpId}>
          PNG, JPEG ou WebP estático, até 2 MB e 4096 × 4096 pixels.
        </p>
        <input
          ref={input}
          type="file"
          hidden
          accept="image/png,image/jpeg,image/webp"
          aria-label="Selecionar foto do perfil"
          aria-describedby={helpId}
          disabled={blocked}
          onChange={(e) => {
            choose(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <div className={styles.photoActions}>
          <Btn
            type="button"
            disabled={blocked}
            onClick={() => input.current?.click()}
          >
            <Camera size={16} aria-hidden="true" />
            {photoKey || selected ? 'Trocar foto' : 'Escolher foto'}
          </Btn>
          {selected && (
            <>
              <Btn
                type="button"
                kind="primary"
                disabled={blocked}
                onClick={() => void upload()}
              >
                {working ? (
                  <LoaderCircle size={16} aria-hidden="true" />
                ) : (
                  <Check size={16} aria-hidden="true" />
                )}
                {working ? 'Salvando foto…' : 'Salvar foto'}
              </Btn>
              <Btn
                type="button"
                disabled={blocked}
                onClick={() => {
                  setSelected(undefined);
                  setError('');
                }}
              >
                Cancelar foto
              </Btn>
            </>
          )}
          {photoKey && !selected && (
            <Btn
              type="button"
              disabled={blocked}
              onClick={() => void changeReference('')}
            >
              <Trash2 size={16} aria-hidden="true" />
              Remover foto
            </Btn>
          )}
          {removedKey && !photoKey && !selected && (
            <Btn
              type="button"
              disabled={blocked}
              onClick={() => void changeReference(removedKey)}
            >
              <RotateCcw size={16} aria-hidden="true" />
              Desfazer remoção
            </Btn>
          )}
        </div>
        {working && !selected && <output>Salvando alteração da foto…</output>}
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        <output className={styles.feedback} aria-live="polite">
          {message}
        </output>
      </div>
    </div>
  );
}

type ProfileDraft = Partial<{
  owner: string;
  profileEmail: string;
  profilePhone: string;
  companyName: string;
  companyDocument: string;
  companyWebsite: string;
  dailyGoal: string;
  monthlyGoal: string;
  requireContract: boolean;
  requireDeposit: boolean;
}>;

export function ProfileSettings() {
  const { snapshot, busy, run, mutationError } = useWorkspace();
  const [draft, setDraft] = useState<ProfileDraft>({});
  const [photoBusy, setPhotoBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const profileId = useId();
  const companyId = useId();
  if (!snapshot) return null;
  const settings = snapshot.state.settings;
  // Only edited form fields override the newest snapshot. Other Settings stay intact.
  const values = {
    ...settings,
    profileEmail: settings.profileEmail || '',
    profilePhone: settings.profilePhone || '',
    companyDocument: settings.companyDocument || '',
    companyWebsite: settings.companyWebsite || '',
    dailyGoal: String(settings.dailyGoal),
    monthlyGoal: String(settings.monthlyGoal / 100),
    ...draft,
  };
  const edit = (changes: ProfileDraft) => {
    setDraft((previous) => ({ ...previous, ...changes }));
    setSaved(false);
  };
  return (
    <section className={'panel settings-panel ' + styles.settings}>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy || photoBusy) return;
          setSaved(false);
          const changes: Record<string, unknown> = { ...draft };
          if (draft.dailyGoal !== undefined)
            changes.dailyGoal = Number(draft.dailyGoal);
          if (draft.monthlyGoal !== undefined)
            changes.monthlyGoal = cents(draft.monthlyGoal);
          const payload = Object.fromEntries(
            Object.entries({ ...settings, ...changes }).filter(
              ([, value]) => value !== undefined,
            ),
          );
          if (
            await run('settings.save', payload, 'Perfil e empresa atualizados.')
          ) {
            setDraft({});
            setSaved(true);
          }
        }}
      >
        <div className="settings-heading">
          <UserRound size={21} aria-hidden="true" />
          <div>
            <h2 id={profileId}>Seu perfil</h2>
            <p>Como você aparece no seu workspace.</p>
          </div>
        </div>
        <ProfilePhotoEditor
          name={values.owner}
          disabled={busy}
          onBusy={setPhotoBusy}
        />
        <fieldset
          className={styles.fields}
          disabled={busy || photoBusy}
          aria-labelledby={profileId}
        >
          <div className="form-grid">
            <Field
              label="Seu nome"
              value={values.owner}
              onChange={(owner) => edit({ owner })}
              required
              maxLength={200}
              autoComplete="name"
            />
            <Field
              label="E-mail de contato"
              value={values.profileEmail}
              onChange={(profileEmail) => edit({ profileEmail })}
              type="email"
              maxLength={200}
              autoComplete="email"
              aria-describedby={profileId + '-contact'}
            />
            <Field
              label="Telefone de contato"
              value={values.profilePhone}
              onChange={(profilePhone) => edit({ profilePhone })}
              type="tel"
              maxLength={200}
              autoComplete="tel"
            />
          </div>
          <p id={profileId + '-contact'} className={styles.note}>
            O e-mail e o telefone são dados de contato. Seu e-mail de acesso
            permanece o mesmo.
          </p>
        </fieldset>
        <div className={'settings-heading ' + styles.companyHeading}>
          <Building2 size={21} aria-hidden="true" />
          <div>
            <h2 id={companyId}>Empresa</h2>
            <p>Dados da empresa, metas e critérios para iniciar a produção.</p>
          </div>
        </div>
        <fieldset
          className={styles.fields}
          disabled={busy || photoBusy}
          aria-labelledby={companyId}
        >
          <div className="form-grid">
            <Field
              label="Nome da empresa"
              value={values.companyName}
              onChange={(companyName) => edit({ companyName })}
              required
              maxLength={200}
              autoComplete="organization"
            />
            <Field
              label="CNPJ"
              value={values.companyDocument}
              onChange={(companyDocument) => edit({ companyDocument })}
              maxLength={200}
              inputMode="numeric"
            />
            <Field
              label="Site da empresa"
              value={values.companyWebsite}
              onChange={(companyWebsite) => edit({ companyWebsite })}
              maxLength={2048}
              inputMode="url"
              autoComplete="url"
              placeholder="https://suaempresa.com.br"
              wide
            />
            <Field
              label="Meta de abordagens / dia"
              value={values.dailyGoal}
              onChange={(dailyGoal) => edit({ dailyGoal })}
              type="number"
              min="1"
              max="100"
              required
            />
            <Field
              label="Meta de vendas / mês (R$)"
              value={values.monthlyGoal}
              onChange={(monthlyGoal) => edit({ monthlyGoal })}
              type="number"
              min="0"
              max="10000000"
              step=".01"
              required
            />
          </div>
          <div className="check-list">
            <CheckField
              label="Exigir contrato assinado ou dispensado antes de avançar a produção"
              checked={values.requireContract}
              onChange={(requireContract) => edit({ requireContract })}
            />
            <CheckField
              label="Exigir pagamento integral da primeira parcela antes de avançar a produção"
              checked={values.requireDeposit}
              onChange={(requireDeposit) => edit({ requireDeposit })}
            />
          </div>
          <div className={styles.saveActions}>
            <Btn kind="primary" type="submit" disabled={busy || photoBusy}>
              {busy ? 'Salvando…' : 'Salvar preferências'}
            </Btn>
            <output aria-live="polite">
              {saved
                ? 'Perfil e empresa atualizados.'
                : Object.keys(draft).length
                  ? 'Alterações ainda não salvas.'
                  : ''}
            </output>
          </div>
          {mutationError && (
            <p className={styles.error} role="alert">
              {mutationError}
            </p>
          )}
        </fieldset>
      </form>
    </section>
  );
}
