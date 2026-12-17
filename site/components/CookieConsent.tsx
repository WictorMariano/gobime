'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

const STORAGE_KEY = 'gobime-cookie-consent';

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      setVisible(saved !== 'accepted' && saved !== 'necessary');
    } catch {
      setVisible(true);
    }
  }, []);

  const choose = (value: 'accepted' | 'necessary') => {
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch {}
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="g-cookie" role="dialog" aria-label="Aviso de cookies">
      <p>
        Usamos cookies para lembrar seu tema, melhorar a navegação e entender o que funciona no site.
        Você pode aceitar ou seguir só com o necessário. Leia a{" "}
        <Link href="/politica-de-privacidade">política de privacidade</Link>.
      </p>
      <div className="g-cookie-actions">
        <button type="button" className="r-button r-secondary" onClick={() => choose('necessary')}>
          Só o necessário
        </button>
        <button type="button" className="r-button r-primary" onClick={() => choose('accepted')}>
          Aceitar cookies
        </button>
      </div>
    </div>
  );
}
