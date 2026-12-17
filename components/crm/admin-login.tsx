'use client';
import { BrandSymbol } from '../brand-symbol';
import { useEffect, useState } from 'react';
import { LockKeyhole } from 'lucide-react';
import { Btn, Field } from './ui';
type AuthState = {
  setupRequired: boolean;
  local: boolean;
  authenticated: boolean;
  chatgpt: boolean;
  error?: string;
};
export function AdminLogin() {
  const [state, setState] = useState<AuthState | null>(null);
  const [email, setEmail] = useState(''),
    [password, setPassword] = useState(''),
    [setupToken, setSetupToken] = useState('');
  const [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    void fetch('/api/auth', { cache: 'no-store' })
      .then(async (response) => {
        const data = (await response.json()) as AuthState;
        if (!response.ok) throw new Error(data.error);
        if (data.authenticated) {
          window.location.replace('/crm');
          return;
        }
        setState(data);
      })
      .catch((error) =>
        setError(error.message || 'Não foi possível conectar.'),
      );
  }, []);
  return (
    <main className="admin-login">
      <section className="panel">
        <a href="/" className="brand">
          <BrandSymbol />
          gobime<em>.</em>
        </a>
        <LockKeyhole size={28} />
        <h1>
          {state?.setupRequired
            ? 'Configure seu acesso'
            : 'Login do administrador'}
        </h1>
        <p>
          {state?.setupRequired
            ? 'Crie o acesso exclusivo para administrar a Gobime.'
            : 'Entre para acompanhar seus clientes e briefings.'}
        </p>
        <form
          className="auth-form"
          onSubmit={async (event) => {
            event.preventDefault();
            setBusy(true);
            setError('');
            try {
              const response = await fetch('/api/auth', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  action: state?.setupRequired ? 'setup' : 'login',
                  email,
                  password,
                  setupToken,
                }),
              });
              const data = (await response.json()) as { error?: string };
              if (!response.ok) throw new Error(data.error);
              window.location.assign('/crm/briefings');
            } catch (error) {
              setError(
                error instanceof Error
                  ? error.message
                  : 'Não foi possível entrar.',
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          <Field
            label="E-mail"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={setEmail}
          />
          <Field
            label={
              state?.setupRequired ? 'Senha (mínimo 10 caracteres)' : 'Senha'
            }
            type="password"
            required
            autoComplete={
              state?.setupRequired ? 'new-password' : 'current-password'
            }
            minLength={state?.setupRequired ? 10 : 1}
            maxLength={200}
            value={password}
            onChange={setPassword}
          />
          {state?.setupRequired && !state.local && (
            <Field
              label="Chave de configuração do administrador"
              type="password"
              required
              value={setupToken}
              onChange={setSetupToken}
            />
          )}
          {error && (
            <p role="alert" className="error-note">
              {error}
            </p>
          )}
          <Btn type="submit" kind="primary" disabled={!state || busy}>
            {busy
              ? 'Aguarde…'
              : state?.setupRequired
                ? 'Criar acesso de administrador'
                : 'Entrar'}
          </Btn>
        </form>
        {state?.chatgpt && (
          <a
            className="text-link"
            href="/signin-with-chatgpt?return_to=/crm"
            target="_top"
          >
            Entrar com a conta ChatGPT do administrador
          </a>
        )}
        <a className="text-link" href="/">
          Voltar ao site
        </a>
      </section>
    </main>
  );
}
