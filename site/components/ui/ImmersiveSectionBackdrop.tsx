"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";

import { cn } from "@/site/lib/cn";

import styles from "./immersive-section-backdrop.module.css";

export type ImmersiveBackdropVariant = "services" | "audience" | "testimonials";

type ImmersiveSectionBackdropProps = {
  variant: ImmersiveBackdropVariant;
  className?: string;
};

type Particle = {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  alpha: number;
  hue: number;
  phase: number;
  pulse: number;
};

const VARIANT_PARTICLE_COUNT: Record<ImmersiveBackdropVariant, number> = {
  services: 72,
  audience: 0,
  testimonials: 0,
};

const VARIANT_HUE: Record<ImmersiveBackdropVariant, [number, number]> = {
  services: [140, 178],
  audience: [165, 210],
  testimonials: [130, 190],
};

function createParticles(
  count: number,
  width: number,
  height: number,
  hueRange: [number, number]
) {
  if (count <= 0) return [] as Particle[];

  const [hueMin, hueMax] = hueRange;
  return Array.from({ length: count }, (_, index) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    size: 0.25 + Math.random() * 0.85,
    speedX: (Math.random() - 0.5) * 1.05,
    speedY: -0.42 - Math.random() * 0.88,
    alpha: 0.14 + Math.random() * 0.38,
    hue: hueMin + Math.random() * (hueMax - hueMin),
    phase: Math.random() * Math.PI * 2,
    pulse: 1.1 + Math.random() * 2.2,
  })) satisfies Particle[];
}

export function ImmersiveSectionBackdrop({
  variant,
  className,
}: ImmersiveSectionBackdropProps) {
  const reduceMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const showParticles =
    !reduceMotion && VARIANT_PARTICLE_COUNT[variant] > 0;

  useEffect(() => {
    if (!showParticles) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let raf = 0;
    let running = true;
    let time = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = createParticles(
        VARIANT_PARTICLE_COUNT[variant],
        width,
        height,
        VARIANT_HUE[variant]
      );
    };

    const draw = () => {
      if (!running) return;
      time += 0.016;
      ctx.clearRect(0, 0, width, height);

      for (const particle of particles) {
        const sway =
          Math.sin(time * particle.pulse + particle.phase) * 0.55;
        particle.x += particle.speedX + sway;
        particle.y += particle.speedY;

        if (particle.y < -12) {
          particle.y = height + 12;
          particle.x = Math.random() * width;
        }
        if (particle.y > height + 12) {
          particle.y = -12;
          particle.x = Math.random() * width;
        }
        if (particle.x < -12) particle.x = width + 12;
        if (particle.x > width + 12) particle.x = -12;

        const glow = ctx.createRadialGradient(
          particle.x,
          particle.y,
          0,
          particle.x,
          particle.y,
          particle.size * 2.2
        );
        glow.addColorStop(
          0,
          `hsla(${particle.hue}, 88%, 72%, ${particle.alpha})`
        );
        glow.addColorStop(
          1,
          `hsla(${particle.hue}, 88%, 72%, 0)`
        );

        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size * 1.35, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = window.requestAnimationFrame(draw);
    };

    resize();
    draw();

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    return () => {
      running = false;
      window.cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [showParticles, variant]);

  return (
    <div
      aria-hidden
      className={cn(
        styles.root,
        variant === "services" && styles.rootServices,
        variant === "audience" && styles.rootAudience,
        variant === "testimonials" && styles.rootTestimonials,
        className
      )}
    >
      <div className={styles.mesh} />
      {variant === "services" ? (
        <div className={styles.topBlend} aria-hidden />
      ) : null}
      {variant === "testimonials" ? (
        <div className={styles.heroWash} aria-hidden />
      ) : null}
      <div className={styles.orbA} />
      <div className={styles.orbB} />
      <div className={styles.orbC} />
      <div className={styles.beam} />
      {variant !== "testimonials" ? <div className={styles.grid} /> : null}
      <div className={styles.vignette} />
      {showParticles ? (
        <canvas ref={canvasRef} className={styles.canvas} />
      ) : null}
    </div>
  );
}
