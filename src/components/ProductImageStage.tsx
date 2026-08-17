"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { MouseEvent } from "react";
import { useCursorInteractions } from "@/lib/use-pointer-fine";
import { getCategoryArt } from "@/lib/category-art";
import { cn } from "@/lib/utils";

interface ProductImageStageProps {
  src: string;
  alt: string;
  /** Product category (displayCategory preferred) — drives the art direction. */
  category?: string | null;
  priority?: boolean;
  sizes?: string;
  /** Max tilt in degrees. Kept conservative (default 3) for a premium, subtle feel. */
  maxTilt?: number;
  /** Aspect ratio utility class, e.g. "aspect-[4/5]" or "aspect-square". */
  className?: string;
  imageClassName?: string;
  /** Padding around the product inside the stage. */
  padding?: string;
}

const MAX_TILT_DEFAULT = 3;

/**
 * A premium product image "stage": category-specific background atmosphere,
 * soft glow, product shadow, the real product (object-fit: contain, never
 * cropped or stretched), and a subtle floor reflection. On desktop the stage
 * performs a conservative cursor-proximity 3D tilt (<=3deg, translateZ up to
 * 20px, scale to 1.04). All motion is disabled on touch devices and when the
 * user prefers reduced motion. A category-tinted fallback replaces broken
 * images so no product ever shows a broken-image icon.
 */
export function ProductImageStage({
  src,
  alt,
  category,
  priority,
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
  maxTilt = MAX_TILT_DEFAULT,
  className,
  imageClassName,
  padding = "p-6 md:p-8",
}: ProductImageStageProps) {
  const canInteract = useCursorInteractions();
  const art = getCategoryArt(category);
  const ref = useRef<HTMLDivElement>(null);
  const [errored, setErrored] = useState(false);
  const [state, setState] = useState<{
    rotateX: number;
    rotateY: number;
    glowX: number;
    glowY: number;
    active: boolean;
  }>({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50, active: false });

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!canInteract || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setState({
      rotateY: (px - 0.5) * (maxTilt * 2),
      rotateX: (0.5 - py) * (maxTilt * 2),
      glowX: px * 100,
      glowY: py * 100,
      active: true,
    });
  };

  const handleLeave = () => {
    setState((s) => ({ ...s, rotateX: 0, rotateY: 0, active: false }));
  };

  const active = state.active && canInteract;

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={cn(
        "group/stage relative w-full aspect-square overflow-hidden [transform-style:preserve-3d] will-change-transform transition-[transform,box-shadow] duration-300 ease-out",
        className
      )}
      style={{
        background: art.background,
        transform: `perspective(1200px) rotateX(${state.rotateX}deg) rotateY(${state.rotateY}deg) scale3d(${active ? 1.04 : 1}, ${active ? 1.04 : 1}, 1)`,
        boxShadow: active
          ? "0 34px 64px -22px rgba(0,0,0,0.6), 0 12px 24px -12px rgba(0,0,0,0.45)"
          : "0 8px 22px -12px rgba(0,0,0,0.35)",
      }}
    >
      {/* ambient corner glow (always subtly present) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          background: `radial-gradient(80% 60% at 50% 0%, ${art.ambient}, transparent 70%)`,
        }}
      />

      {/* radial cursor glow (desktop only, fades in on hover) */}
      {canInteract && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 pointer-events-none transition-opacity duration-300"
          style={{
            opacity: active ? 1 : 0,
            background: `radial-gradient(circle at ${state.glowX}% ${state.glowY}%, ${art.glow}, transparent 55%)`,
          }}
        />
      )}

      {errored ? (
        <StageFallback accent={art.accent} label={art.label} />
      ) : (
        <>
          {/* product image, raised slightly for a depth cue */}
          <div
            className={cn("absolute inset-0 z-20", padding)}
            style={{ transform: canInteract && active ? "translateZ(20px)" : "translateZ(0px)", transition: "transform 300ms ease-out" }}
          >
            <div className="relative w-full h-full">
              <Image
                src={src}
                alt={alt}
                fill
                priority={priority}
                sizes={sizes}
                onError={() => setErrored(true)}
                className={cn(
                  "object-contain drop-shadow-[0_18px_30px_rgba(0,0,0,0.5)] transition-[filter] duration-500",
                  active ? "brightness-105 saturate-[1.12]" : "brightness-100 saturate-100",
                  imageClassName
                )}
              />
            </div>
          </div>

          {/* soft floor reflection / plinth shadow beneath the product */}
          <div
            aria-hidden="true"
            className="absolute bottom-5 left-1/2 z-10 h-6 w-2/3 -translate-x-1/2 rounded-[50%] bg-black/45 blur-xl transition-all duration-300"
            style={{ opacity: active ? 0.7 : 0.5, width: active ? "58%" : "66%" }}
          />
        </>
      )}
    </div>
  );
}

function StageFallback({ accent, label }: { accent: string; label: string }) {
  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 p-6 text-center">
      <div
        className="flex h-16 w-16 items-center justify-center rounded-full border"
        style={{ borderColor: accent, color: accent }}
        aria-hidden="true"
      >
        <span className="font-heading text-2xl">SB</span>
      </div>
      <span className="font-heading text-lg tracking-[0.2em] text-white/70">SEABIZ</span>
      <span className="text-xs uppercase tracking-[0.25em] text-white/40">{label}</span>
    </div>
  );
}
