"use client";

import { useReducedMotion } from "framer-motion";

import { site } from "@/site/content/site";
import { cn } from "@/site/lib/cn";

function IconInstagram({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden>
      <path d="M 9.9980469 3 C 6.1390469 3 3 6.1419531 3 10.001953 L 3 20.001953 C 3 23.860953 6.1419531 27 10.001953 27 L 20.001953 27 C 23.860953 27 27 23.858047 27 19.998047 L 27 9.9980469 C 27 6.1390469 23.858047 3 19.998047 3 L 9.9980469 3 z M 22 7 C 22.552 7 23 7.448 23 8 C 23 8.552 22.552 9 22 9 C 21.448 9 21 8.552 21 8 C 21 7.448 21.448 7 22 7 z M 15 9 C 18.309 9 21 11.691 21 15 C 21 18.309 18.309 21 15 21 C 11.691 21 9 18.309 9 15 C 9 11.691 11.691 9 15 9 z M 15 11 A 4 4 0 0 0 11 15 A 4 4 0 0 0 15 19 A 4 4 0 0 0 19 15 A 4 4 0 0 0 15 11 z" />
    </svg>
  );
}

function IconYoutube({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden>
      <path d="M23.5 6.2a3.1 3.1 0 0 0-2.2-2.2C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.3.5A3.1 3.1 0 0 0 .5 6.2 32.6 32.6 0 0 0 0 12a32.6 32.6 0 0 0 .5 5.8 3.1 3.1 0 0 0 2.2 2.2c1.8.5 9.3.5 9.3.5s7.5 0 9.3-.5a3.1 3.1 0 0 0 2.2-2.2A32.6 32.6 0 0 0 24 12a32.6 32.6 0 0 0-.5-5.8zM9.8 15.5v-7l6.2 3.5-6.2 3.5z" />
    </svg>
  );
}

function IconDiscord({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden>
      <path d="M20.32 4.37A19.8 19.8 0 0 0 15.89 3c-.2.36-.43.85-.59 1.23a18.3 18.3 0 0 0-6.6 0A12 12 0 0 0 8.1 3a19.7 19.7 0 0 0-4.44 1.38C.96 9.05.36 13.6.7 18.1A19.9 19.9 0 0 0 6.1 21c.4-.55.76-1.14 1.07-1.76a12.9 12.9 0 0 1-1.68-.81c.14-.1.28-.21.41-.32 3.23 1.52 6.73 1.52 9.93 0 .14.11.27.22.41.32-.54.32-1.1.59-1.69.81.31.62.67 1.21 1.07 1.76a19.8 19.8 0 0 0 5.41-2.9c.4-5.22-.69-9.73-2.71-13.73ZM8.02 15.33c-.97 0-1.77-.9-1.77-2s.78-2.01 1.77-2.01 1.79.9 1.77 2.01-.8 2-1.77 2Zm7.96 0c-.97 0-1.77-.9-1.77-2s.78-2.01 1.77-2.01 1.79.9 1.77 2.01-.78 2-1.77 2Z" />
    </svg>
  );
}

export function FooterSocialsCard({ className }: { className?: string }) {
  const reduceMotion = useReducedMotion();

  return (
    <div
      className={cn(
        "fsc-root group relative h-[200px] w-[200px] shrink-0 overflow-hidden rounded-[28px]",
        reduceMotion && "fsc-root--static",
        !reduceMotion && "transition-transform duration-1000 ease-in-out md:hover:scale-110",
        className
      )}
    >
      <div className="fsc-bg pointer-events-none absolute inset-0" aria-hidden />

      <p
        className={cn(
          "fsc-logo pointer-events-none absolute right-1/2 bottom-1/2 z-[5] text-[1.05rem] font-semibold tracking-[0.22em]",
          !reduceMotion && "transition-all duration-[600ms] ease-in-out"
        )}
      >
        Redes
      </p>

      <a
        href={site.links.instagram}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Instagram"
        className={cn(
          "fsc-box fsc-box1 absolute z-[1] block rounded-[inherit] p-2.5 text-right focus-visible:z-[50] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
          !reduceMotion && "transition-all duration-1000 ease-in-out"
        )}
      >
        <span className="fsc-icon inline-block h-5 w-5">
          <IconInstagram className="fsc-svg h-full w-full" />
        </span>
      </a>

      <a
        href={site.links.youtube}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="YouTube"
        className={cn(
          "fsc-box fsc-box2 absolute z-[2] block rounded-[inherit] p-2.5 text-right focus-visible:z-[50] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
          !reduceMotion && "transition-all duration-1000 ease-in-out"
        )}
      >
        <span className="fsc-icon inline-block h-5 w-5">
          <IconYoutube className="fsc-svg h-full w-full" />
        </span>
      </a>

      <a
        href={site.links.discord}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Discord"
        className={cn(
          "fsc-box fsc-box3 absolute z-[3] block rounded-[inherit] p-2.5 text-right focus-visible:z-[50] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
          !reduceMotion && "transition-all duration-1000 ease-in-out"
        )}
      >
        <span className="fsc-icon inline-block h-5 w-5">
          <IconDiscord className="fsc-svg h-full w-full" />
        </span>
      </a>

      <div
        className={cn(
          "fsc-box fsc-box4 pointer-events-none absolute z-[4] p-2.5",
          !reduceMotion && "transition-all duration-1000 ease-in-out"
        )}
        aria-hidden
      />
    </div>
  );
}
