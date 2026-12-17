import styles from "@/site/components/hero-stats-glow-bar.module.css";

export type HeroStatIcon = "box" | "smile" | "zap" | "globe";

export type HeroStatItem = {
  icon: HeroStatIcon;
  value: string;
  label: string;
};

type HeroStatsGlowBarProps = {
  items: readonly HeroStatItem[];
};

function StatIcon({ type }: { type: HeroStatIcon }) {
  const cls = "h-4 w-4 md:h-[1.05rem] md:w-[1.05rem]";
  switch (type) {
    case "box":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden>
          <path
            d="M12 4L20 8v8l-8 4-8-4V8l8-4z"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path
            d="M12 12l8-4M12 12v8M12 12L4 8"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
        </svg>
      );
    case "smile":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden>
          <circle
            cx="12"
            cy="12"
            r="9"
            stroke="currentColor"
            strokeWidth="1.35"
          />
          <path
            d="M8 14c1.2 2 6.8 2 8 0"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <circle cx="9" cy="10" r="1" fill="currentColor" />
          <circle cx="15" cy="10" r="1" fill="currentColor" />
        </svg>
      );
    case "zap":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden>
          <path
            d="M13 2L4 14h7l-1 8 10-14h-7l0-6z"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>
      );
    case "globe":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" aria-hidden>
          <circle
            cx="12"
            cy="12"
            r="9"
            stroke="currentColor"
            strokeWidth="1.35"
          />
          <path
            d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      );
    default:
      return null;
  }
}

export function HeroStatsGlowBar({ items }: HeroStatsGlowBarProps) {
  return (
    <div className={styles.wrap} aria-label="Indicadores da empresa">
      <div className={styles.barOuter}>
        <div className={styles.barInner}>
          <div className={styles.ray} aria-hidden />
          <div className={styles.topLine} aria-hidden />
          <div className={styles.dot} aria-hidden />
          <div className={styles.grid}>
            {items.map((item) => (
              <div key={item.label} className={styles.cell}>
                <div className={styles.iconRing}>
                  <StatIcon type={item.icon} />
                </div>
                <div className={styles.textCol}>
                  <span className={styles.value}>{item.value}</span>
                  <span className={styles.label}>{item.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
