/** Original brand artwork; CSS follows the workspace's saved light/dark theme. */
export function BrandSymbol({
  theme = 'auto',
}: {
  theme?: 'auto' | 'dark' | 'light';
}) {
  return (
    <span className={`gobime-symbol gobime-symbol-${theme}`} aria-hidden="true">
      {/* Native images preserve the supplied transparent PNGs without an image service. */}
      {/* eslint-disable next/no-img-element */}
      {theme !== 'dark' && (
        <img
          className="gobime-symbol-light"
          src="/brand/gobime-light.png"
          alt=""
          width={52}
          height={36}
        />
      )}
      {theme !== 'light' && (
        <img
          className="gobime-symbol-dark"
          src="/brand/gobime-dark.png"
          alt=""
          width={52}
          height={36}
        />
      )}
    </span>
  );
}
