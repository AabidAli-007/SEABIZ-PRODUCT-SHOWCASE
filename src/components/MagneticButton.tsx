"use client";

import { useRef, useState } from "react";
import type { MouseEvent, ReactNode } from "react";
import { motion } from "framer-motion";
import { useCursorInteractions } from "@/lib/use-pointer-fine";
import { cn } from "@/lib/utils";

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  /** How strongly the button follows the cursor. Kept subtle by default. */
  strength?: number;
  as?: "div";
}

/**
 * Wraps an important CTA (e.g. a Link/anchor) and gives it a subtle magnetic
 * pull toward the cursor on desktop. Disabled on touch devices and when
 * reduced motion is requested. The child is expected to render its own
 * link/button element; this only adds the transform wrapper.
 */
export function MagneticButton({ children, className, strength = 0.35 }: MagneticButtonProps) {
  const canInteract = useCursorInteractions();
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!canInteract || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = e.clientX - (rect.left + rect.width / 2);
    const y = e.clientY - (rect.top + rect.height / 2);
    setPos({ x: x * strength, y: y * strength });
  };

  const handleLeave = () => setPos({ x: 0, y: 0 });

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      animate={{ x: pos.x, y: pos.y }}
      transition={{ type: "spring", stiffness: 200, damping: 15, mass: 0.5 }}
      className={cn("inline-block", className)}
    >
      {children}
    </motion.div>
  );
}
