"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { MouseEvent } from "react";
import { useCursorInteractions } from "@/lib/use-pointer-fine";
import { cn } from "@/lib/utils";

interface ProductImageStageProps {
  src: string;
  alt: string;
  priority?: boolean;
  sizes?: string;
  /** Max tilt in degrees. Kept conservative (default 3) for a premium, subtle feel. */
  maxTilt?: number;
  className?: string;
  imageClassName?: string;
}

const MAX_TILT_DEFAULT = 3;

/**
 * A premium product image "stage": fixed aspect box, object-fit: contain,
 * a soft plinth/gradient, and a subtle desktop-only 3D tilt that follows
 * cursor proximity. Disabled on touch devices and when reduced motion is
 * requested.
 */
export function ProductImageStage({
  src,
  alt,
  priority,
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
  maxTilt = MAX_TILT_DEFAULT,
  className,
  imageClassName,
}: ProductImageStageProps) {
  const canInteract = useCursorInteractions();
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<{
    transform: string;
    glowX: number;
    glowY: number;
    active: boolean;
  }>({ transform: "", glowX: 50, glowY: 50, active: false });

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!canInteract || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * (maxTilt * 2);
    const rotateX = (0.5 - py) * (maxTilt * 2);
    setStyle({
      transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.03, 1.03, 1.03)`,
      glowX: px * 100,
      glowY: py * 100,
      active: true,
    });
  };

  const handleLeave = () => {
    setStyle((s) => ({ ...s, transform: "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)", active: false }));
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={cn(
        "relative w-full aspect-square overflow-hidden bg-[var(--color-primary)] [transform-style:preserve-3d] will-change-transform transition-[transform,box-shadow] duration-300 ease-out",
        className
      )}
      style={{
        transform: style.transform || "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)",
        boxShadow: style.active
          ? "0 30px 60px -20px rgba(0,0,0,0.55), 0 10px 20px -10px rgba(0,0,0,0.4)"
          : "0 8px 20px -10px rgba(0,0,0,0.3)",
      }}
    >
      {/* radial cursor glow */}
      {canInteract && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 pointer-events-none transition-opacity duration-300"
          style={{
            opacity: style.active ? 1 : 0,
            background: `radial-gradient(circle at ${style.glowX}% ${style.glowY}%, rgba(212,175,55,0.14), transparent 60%)`,
          }}
        />
      )}

      {/* image layer sits slightly "raised" for a depth cue */}
      <div
        className="absolute inset-0 p-6 md:p-8"
        style={{ transform: canInteract ? "translateZ(28px)" : undefined }}
      >
        <div className="relative w-full h-full">
          <Image
            src={src}
            alt={alt}
            fill
            priority={priority}
            sizes={sizes}
            className={cn("object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.45)]", imageClassName)}
          />
        </div>
      </div>

      {/* soft plinth shadow beneath the product */}
      <div
        aria-hidden="true"
        className="absolute bottom-4 left-1/2 -translate-x-1/2 w-2/3 h-6 rounded-full bg-black/40 blur-lg"
      />
    </div>
  );
}
