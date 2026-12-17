import styles from './app-create-animation.module.css';

export function AppCreateAnimation() {
  return (
    <div className={styles.root} aria-hidden>
      <div className={`${styles.scene} ${styles.code}`}>
        <div className={styles.laptop}>
          <div className={styles.lid}>
            <div className={styles.editor}>
              <div className={styles.bar}>
                <i /><i /><i />
                <span>App.tsx</span>
              </div>
              <pre>
                <div><em>export function</em> App() {'{'}</div>
                <div>  <em>return</em> (</div>
                <div>    &lt;<b>Screen</b> /&gt;</div>
                <div>  )</div>
                <div>{'}'}</div>
              </pre>
            </div>
          </div>
          <div className={styles.deck} />
        </div>
      </div>

      <div className={`${styles.scene} ${styles.design}`}>
        <div className={styles.board}>
          <span className={styles.art} />
          <span className={styles.wire} />
          <span className={styles.chip}>UI</span>
        </div>
      </div>

      <div className={`${styles.scene} ${styles.app}`}>
        <div className={styles.phone}>
          <span className={styles.notch} />
          <div className={styles.screen}>
            <div className={styles.header}><b /><span /></div>
            <div className={styles.hero} />
            <div className={styles.row}><i /><span /></div>
            <div className={styles.row}><i /><span /></div>
            <div className={styles.cta} />
          </div>
        </div>
      </div>
    </div>
  );
}
