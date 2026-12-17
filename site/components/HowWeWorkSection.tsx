import type { CSSProperties, ReactNode } from 'react';
import { Lock, Sparkle } from 'lucide-react';
import { BalancedHeading } from '@/site/components/studio/BalancedHeading';
import { site } from '@/site/content/site';
import { cn } from '@/site/lib/cn';
import styles from './how-we-work.module.css';

const BELT_PATH = 'M-40 172C20 172 55 112 185.5 112C316 112 351 172 411 172';
const BELT_DURATION = 22;
const PENCIL_PATH = 'M36 18h148v132H36Z M48 36h124 M48 46h124v52H48Z M48 112h88 M48 124h64 M48 138h44';

function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <article className={cn(styles.card, className)}>{children}</article>;
}

function Title({ children }: { children: ReactNode }) {
  return <h3 className={styles.title}>{children}</h3>;
}

function Mark({ src, className }: { src: string; className?: string }) {
  return (
    <span
      className={className}
      style={{ '--mark': `url("${src}")` } as CSSProperties}
      aria-hidden
    />
  );
}

function BriefingNotes() {
  const lines = ['Objetivo', 'Público', 'Tom', 'Páginas'];

  return (
    <div className={styles.visual}>
      <div className={styles.briefStage}>
        <div className={styles.briefSheet}>
          <span className={styles.briefLabel}>Briefing</span>
          <ul>
            {lines.map((line) => (
              <li key={line}>
                <i />
                {line}
              </li>
            ))}
          </ul>
          <b className={styles.briefCursor} />
        </div>
      </div>
    </div>
  );
}

function SketchDraw() {
  return (
    <div className={styles.visual}>
      <div className={styles.sketchStage}>
        <svg className={styles.sketch} viewBox="0 0 220 168" fill="none" aria-hidden>
          <rect className={cn(styles.draw, styles.d1)} x="36" y="18" width="148" height="132" rx="10" pathLength="1" />
          <path className={cn(styles.draw, styles.d2)} d="M48 36h124" pathLength="1" />
          <rect className={cn(styles.draw, styles.d3)} x="48" y="46" width="124" height="52" rx="6" pathLength="1" />
          <path className={cn(styles.draw, styles.d4)} d="M48 112h88" pathLength="1" />
          <path className={cn(styles.draw, styles.d5)} d="M48 124h64" pathLength="1" />
          <rect className={cn(styles.draw, styles.d6)} x="48" y="136" width="44" height="8" rx="4" pathLength="1" />
          <g className={styles.pencil}>
            <animateMotion
              dur="7s"
              repeatCount="indefinite"
              calcMode="linear"
              rotate="auto"
              path={PENCIL_PATH}
            />
            <path d="M0 0l11-3 3 11-8 3z" />
            <path d="M11-3l4-8 8 4-4 8z" />
          </g>
        </svg>
      </div>
    </div>
  );
}

function FigmaLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 38 57" className={className} aria-hidden>
      <path fill="#1ABCFE" d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" />
      <path fill="#0ACF83" d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5A9.5 9.5 0 1 1 0 47.5z" />
      <path fill="#FF7262" d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" />
      <path fill="#F24E1E" d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" />
      <path fill="#A259FF" d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" />
    </svg>
  );
}

function FigmaOrbit() {
  return (
    <div className={styles.visual}>
      <div className={styles.orbitStage}>
        <div className={styles.orbit}>
          <svg className={styles.orbitRing} viewBox="0 0 229 109" fill="none" aria-hidden>
            <ellipse cx="114.5" cy="54.5" rx="108" ry="48" />
          </svg>
          <FigmaLogo className={styles.figma} />
          <Sparkle className={styles.sparkleA} size={13} fill="currentColor" />
          <Sparkle className={styles.sparkleB} size={11} fill="currentColor" />
        </div>
      </div>
    </div>
  );
}

function CodeEditor() {
  const lines: ReactNode[] = [
    <>
      <span className={styles.kw}>export function </span>
      <span className={styles.fn}>TelaApp</span>
      {'() {'}
    </>,
    <>
      {'  '}
      <span className={styles.kw}>const</span>
      {' { etapa } = '}
      <span className={styles.fn}>useEntrega</span>
      {'();'}
    </>,
    <>
      {'  '}
      <span className={styles.tag}>&lt;SafeAreaView</span>
      {' '}
      <span className={styles.attr}>layout</span>
    </>,
    <>
      {'    '}
      <span className={styles.attr}>className</span>
      =
      <span className={styles.str}>&quot;screen&quot;</span>
      &gt;
    </>,
    <>
      {'  '}
      <span className={styles.tag}>&lt;/SafeAreaView&gt;</span>
    </>,
  ];

  return (
    <div className={styles.visual}>
      <div className={styles.editorGlow} aria-hidden />
      <div className={styles.editor} aria-hidden>
        <div className={styles.editorBar}>
          <div className={styles.editorDots}>
            <span /><span /><span />
          </div>
          <span>AppScreen.tsx</span>
          <em>React Native + TS</em>
        </div>
        <pre className={styles.editorCode}>
          {lines.map((line, index) => <div key={index}>{line}</div>)}
        </pre>
      </div>
    </div>
  );
}

function TechBelt() {
  const tools = site.howWeWork.tools;
  const step = BELT_DURATION / tools.length;

  return (
    <div className={styles.visual}>
      <svg
        viewBox="0 0 371 258"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
        className={styles.beltLive}
      >
        {tools.map((tool, index) => (
          <g key={tool.name}>
            <animateMotion
              dur={`${BELT_DURATION}s`}
              begin={`${-index * step}s`}
              repeatCount="indefinite"
              calcMode="linear"
              rotate="auto"
              path={BELT_PATH}
            />
            <foreignObject x="-30" y="-30" width="60" height="60" className={styles.beltObject}>
              <div className={styles.beltTile} style={{ background: tool.bg }}>
                <Mark src={tool.src} className={styles.beltMark} />
              </div>
            </foreignObject>
          </g>
        ))}
      </svg>
      <div className={styles.beltStatic} aria-hidden>
        {tools.map((tool) => (
          <div key={tool.name} className={styles.beltTile} style={{ background: tool.bg }}>
            <Mark src={tool.src} className={styles.beltMark} />
          </div>
        ))}
      </div>
    </div>
  );
}

const securityChips = [
  { name: 'Cloudflare', src: '/tech/cloudflare.svg' },
  { name: 'Pentest' },
  { name: 'WAF' },
  { name: 'SSL' },
] as const;

function SecurityScan() {
  return (
    <div className={styles.visual}>
      <div className={styles.secureStage}>
        <div className={styles.secureLock}>
          <Lock size={26} strokeWidth={1.7} />
          <span className={styles.scanLine} />
        </div>
        <div className={styles.secureRail}>
          <div className={styles.secureTrack}>
            {[0, 1].map((copy) => (
              <div className={styles.secureSet} key={copy} aria-hidden={copy === 1 || undefined}>
                {securityChips.map((chip) => (
                  <span key={`${copy}-${chip.name}`} className={styles.secureChip}>
                    {'src' in chip ? <Mark src={chip.src} className={styles.secureMark} /> : null}
                    {chip.name}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function HowWeWorkSection() {
  const { title, lead, cards } = site.howWeWork;

  return (
    <section className="r-section r-how" id="como-fazemos" aria-labelledby="como-fazemos-heading">
      <div className="r-container">
        <div className={styles.intro}>
          <BalancedHeading id="como-fazemos-heading" text={title} />
          <p className={styles.moment}>Seu momento é o nosso <span>ponto de partida.</span></p>
          <p>{lead}</p>
        </div>
        <div className={styles.bento}>
          <div className={styles.rowWide}>
            <Card className={styles.cardPadTop}>
              <Title>{cards.briefing}</Title>
              <BriefingNotes />
            </Card>
            <Card className={styles.cardPadTop}>
              <Title>{cards.sketch}</Title>
              <SketchDraw />
            </Card>
            <Card className={styles.cardPadBottom}>
              <FigmaOrbit />
              <Title>{cards.design}</Title>
            </Card>
          </div>
          <div className={styles.rowEqual}>
            <Card className={styles.cardShort}>
              <Title>{cards.code}</Title>
              <CodeEditor />
            </Card>
            <Card className={styles.cardShort}>
              <h3 className={styles.srOnly}>{cards.stack}</h3>
              <TechBelt />
            </Card>
            <Card className={cn(styles.cardShort, styles.cardPadBottom)}>
              <SecurityScan />
              <Title>{cards.security}</Title>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
