import type { ReactNode } from "react";

import DynamicWaveCanvasBackground from "@/site/components/ui/dynamic-wave-canvas-background";

type TestSectionHeroProps = {
  /** URL pública do MP4 (ex.: `/videos/ficheiro.mp4` em `public/videos/`). Vazio = ondas em canvas + overlay. */
  videoSrc: string;
  /** Navegação no topo da hero (fluxo normal, entre o overlay e o conteúdo). */
  header?: ReactNode;
  children: ReactNode;
};

const heroOverlayClassName =
  "absolute inset-0 z-[1] bg-gradient-to-b from-black/75 via-black/45 via-[#102d1d]/30 to-[#102d1d]/35";

export function TestSectionHero({ videoSrc, header, children }: TestSectionHeroProps) {
  const showVideo = videoSrc.length > 0;

  return (
    <section
      id="secao-teste"
      className="relative isolate flex min-h-[88dvh] w-full flex-col items-stretch overflow-hidden scroll-mt-24 sm:min-h-[90dvh] md:min-h-[92dvh] lg:min-h-screen xl:min-h-screen"
      aria-labelledby="secao-teste-heading"
    >
      {showVideo ? (
        <>
          <video
            className="absolute inset-0 z-0 h-full w-full object-cover object-center"
            src={videoSrc}
            preload="auto"
            autoPlay
            muted
            loop
            playsInline
            aria-hidden
          />
          <div className={heroOverlayClassName} aria-hidden />
        </>
      ) : (
        <>
          <div className="absolute inset-0 z-0">
            <DynamicWaveCanvasBackground />
          </div>
          <div className={heroOverlayClassName} aria-hidden />
        </>
      )}
      {header ? <div className="relative z-[25]">{header}</div> : null}
      <div className="relative z-[2] mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col px-4 pt-6 pb-8 sm:px-6 sm:pt-8 sm:pb-10 md:px-8 md:pt-10 md:pb-12 lg:pt-12 lg:pb-14">
        {children}
      </div>
    </section>
  );
}
