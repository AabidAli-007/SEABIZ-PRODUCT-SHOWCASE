import Image from "next/image";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ProductImageStageProps {
  src: string;
  alt: string;
  isMobile?: boolean;
  prefersReducedMotion?: boolean;
  isHovered?: boolean;
  imageScale?: number;
  imageDepth?: number;
  className?: string;
  priority?: boolean;
}

export function ProductImageStage({
  src,
  alt,
  isMobile = false,
  prefersReducedMotion = false,
  isHovered = false,
  imageScale = 1,
  imageDepth = 0,
  className,
  priority = false,
}: ProductImageStageProps) {
  return (
    <div className={cn("relative w-full aspect-[4/5] overflow-hidden bg-[#0A0A0F] border border-white/5", className)}>
      {/* Subtle radial glow */}
      <div className="absolute inset-0 bg-radial-gradient from-[var(--color-purple)]/5 via-transparent to-transparent opacity-60" />

      {/* Accent glow on hover */}
      {isHovered && !isMobile && !prefersReducedMotion && (
        <motion.div
          className="absolute inset-0 bg-radial-gradient from-[#D41469]/8 via-transparent to-transparent"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        />
      )}

      {/* Product Image with Staging */}
      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        style={{
          transform: isMobile || prefersReducedMotion
            ? undefined
            : `translateZ(${imageDepth}px) scale(${imageScale})`,
        }}
        transition={
          isMobile || prefersReducedMotion
            ? { duration: 0.4 }
            : { type: "spring", stiffness: 300, damping: 22 }
        }
      >
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          className="object-contain p-6 drop-shadow-2xl saturate-50 group-hover:saturate-100 transition-all duration-700"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
      </motion.div>

      {/* Soft floor reflection effect */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[#0A0A0F]/80 via-transparent to-transparent pointer-events-none" />

      {/* Subtle shadow/depth indicator */}
      <div className="absolute inset-0 shadow-2xl shadow-black/40 inset-shadow pointer-events-none" />
    </div>
  );
}
