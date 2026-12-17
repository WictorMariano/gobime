'use client';

import { useId } from 'react';
import { usePublicTheme } from '@/site/components/PublicTheme';
import styles from '@/site/components/theme-switch.module.css';

function Circle() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="50" />
    </svg>
  );
}

function Star() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M 0 10 C 10 10,10 10 ,0 10 C 10 10 , 10 10 , 10 20 C 10 10 , 10 10 , 20 10 C 10 10 , 10 10 , 10 0 C 10 10,10 10 ,0 10 Z" />
    </svg>
  );
}

export function ThemeSwitch({ className }: { className?: string }) {
  const { theme, toggleTheme } = usePublicTheme();
  const inputId = useId();
  const dark = theme === 'dark';

  return (
    <label className={[styles.switch, className].filter(Boolean).join(' ')} htmlFor={inputId}>
      <input
        id={inputId}
        className={styles.input}
        type="checkbox"
        checked={dark}
        onChange={toggleTheme}
        aria-label={dark ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
      />
      <div className={styles.slider}>
        <div className={styles.sunMoon}>
          <span className={`${styles.moonDot} ${styles.moonDot1}`}><Circle /></span>
          <span className={`${styles.moonDot} ${styles.moonDot2}`}><Circle /></span>
          <span className={`${styles.moonDot} ${styles.moonDot3}`}><Circle /></span>
          <span className={`${styles.lightRay} ${styles.lightRay1}`}><Circle /></span>
          <span className={`${styles.lightRay} ${styles.lightRay2}`}><Circle /></span>
          <span className={`${styles.lightRay} ${styles.lightRay3}`}><Circle /></span>
          <span className={`${styles.cloudDark} ${styles.cloud1}`}><Circle /></span>
          <span className={`${styles.cloudDark} ${styles.cloud2}`}><Circle /></span>
          <span className={`${styles.cloudDark} ${styles.cloud3}`}><Circle /></span>
          <span className={`${styles.cloudLight} ${styles.cloud4}`}><Circle /></span>
          <span className={`${styles.cloudLight} ${styles.cloud5}`}><Circle /></span>
          <span className={`${styles.cloudLight} ${styles.cloud6}`}><Circle /></span>
        </div>
        <div className={styles.stars}>
          <span className={`${styles.star} ${styles.star1}`}><Star /></span>
          <span className={`${styles.star} ${styles.star2}`}><Star /></span>
          <span className={`${styles.star} ${styles.star3}`}><Star /></span>
          <span className={`${styles.star} ${styles.star4}`}><Star /></span>
        </div>
      </div>
    </label>
  );
}
