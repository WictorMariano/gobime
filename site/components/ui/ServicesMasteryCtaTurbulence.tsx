/** SVG filter defs (shared, single instance on page): subset of the reference for performance */
export function ServicesMasteryCtaTurbulence() {
  return (
    <svg
      className="pointer-events-none absolute h-0 w-0 overflow-hidden"
      aria-hidden
      width={0}
      height={0}
    >
      <defs>
        {[
          { id: "gobime-cta-turb-0", scale: 16, seed1: 1, seed2: 2, dy: 140, dx: 98 },
          { id: "gobime-cta-turb-1", scale: 18, seed1: 3, seed2: 4, dy: 220, dx: 160 },
          { id: "gobime-cta-turb-2", scale: 20, seed1: 5, seed2: 6, dy: 310, dx: 230 },
          { id: "gobime-cta-turb-3", scale: 22, seed1: 7, seed2: 8, dy: 420, dx: 320 },
        ].map((c) => (
          <filter
            key={c.id}
            id={c.id}
            colorInterpolationFilters="sRGB"
            x="-20%"
            y="-20%"
            width="260"
            height="520"
          >
            <feTurbulence
              type="turbulence"
              baseFrequency="0.02"
              numOctaves={9}
              seed={c.seed1}
              result="n1"
            />
            <feOffset in="n1" dx={0} dy={c.dy} result="o1" />
            <feTurbulence
              type="turbulence"
              baseFrequency="0.02"
              numOctaves={9}
              seed={c.seed1}
              result="n2"
            />
            <feOffset in="n2" dx={0} dy={-c.dy} result="o2" />
            <feTurbulence
              type="turbulence"
              baseFrequency="0.02"
              numOctaves={9}
              seed={c.seed2}
              result="n3"
            />
            <feOffset in="n3" dx={c.dx} dy={0} result="o3" />
            <feTurbulence
              type="turbulence"
              baseFrequency="0.02"
              numOctaves={9}
              seed={c.seed2}
              result="n4"
            />
            <feOffset in="n4" dx={-c.dx} dy={0} result="o4" />
            <feComposite in="o1" in2="o2" result="p1" />
            <feComposite in="o3" in2="o4" result="p2" />
            <feBlend in="p1" in2="p2" mode="color-dodge" result="cn" />
            <feDisplacementMap
              in="SourceGraphic"
              in2="cn"
              scale={c.scale}
              xChannelSelector="R"
              yChannelSelector="B"
            />
          </filter>
        ))}
      </defs>
    </svg>
  );
}
