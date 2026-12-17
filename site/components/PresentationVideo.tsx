"use client";

import Image, { type StaticImageData } from "next/image";
import { useState } from "react";
import { Play } from "lucide-react";

type PresentationVideoProps = {
  videoId: string;
  thumbnail: StaticImageData;
};

export function PresentationVideo({ videoId, thumbnail }: PresentationVideoProps) {
  const hasVideo = /^[A-Za-z0-9_-]{11}$/.test(videoId);
  const [playing, setPlaying] = useState(false);

  if (playing && hasVideo) {
    return (
      <div className="r-presentation-video">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&controls=1`}
          title="Conheça a Gobime: vídeo de apresentação"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <div className="r-presentation-video">
      <Image
        src={thumbnail}
        alt="Seu negócio está invisível? Veja como a Gobime atrai clientes"
        fill
        sizes="(max-width: 768px) 100vw, 1320px"
        priority
      />
      {hasVideo ? <button
        type="button"
        className="r-presentation-play"
        aria-label={hasVideo ? "Reproduzir vídeo de apresentação" : "Vídeo de apresentação"}
        onClick={() => {
          if (hasVideo) setPlaying(true);
        }}
      >
        <span aria-hidden="true">
          <i className="r-presentation-play-tint" />
          <i className="r-presentation-play-spec" />
          <Play size={32} fill="currentColor" />
        </span>
      </button> : <div className="r-presentation-caption"><span>Vídeo de apresentação em breve</span></div>}
    </div>
  );
}
