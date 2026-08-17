"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import type { Product } from "@/data/products";
import { ProductImageStage } from "./ProductImageStage";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [depth, setDepth] = useState({ card: 0, image: 0 });
  const [imageScale, setImageScale] = useState(1);
  const [cursorProximity, setCursorProximity] = useState({ x: 0, y: 0 });
  const [isMobile, setIsMobile] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Detect mobile and motion preferences
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsMobile(window.matchMedia("(max-width: 768px)").matches);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPrefersReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  // Desktop 3D tilt effect
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isMobile || prefersReducedMotion) return;

    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const x = e.clientX - centerX;
    const y = e.clientY - centerY;

    // Calculate rotation (max ±3 degrees)
    const rotateX = (y / (rect.height / 2)) * -3;
    const rotateY = (x / (rect.width / 2)) * 3;

    setRotation({ x: rotateX, y: rotateY });
    setDepth({ card: 8, image: 20 });
    setImageScale(1.04);

    // Cursor proximity effect (from afar)
    if (containerRef.current) {
      const proximityDistance = 150; // pixels
      const distance = Math.sqrt(x * x + y * y);
      const proximity = Math.max(0, 1 - distance / proximityDistance);
      const maxMovement = 10;
      setCursorProximity({
        x: (x / Math.max(distance, 1)) * proximity * maxMovement,
        y: (y / Math.max(distance, 1)) * proximity * maxMovement,
      });
    }
  };

  const handleMouseLeave = () => {
    setRotation({ x: 0, y: 0 });
    setDepth({ card: 0, image: 0 });
    setImageScale(1);
    setCursorProximity({ x: 0, y: 0 });
    setIsHovered(false);
  };

  const handleMouseEnter = () => {
    if (!prefersReducedMotion) {
      setIsHovered(true);
    }
  };

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, y: 40, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{
        duration: 0.6,
        delay: prefersReducedMotion ? 0 : (index || 0) * 0.04,
        ease: "easeOut",
      }}
      className="group relative h-full"
    >
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onMouseEnter={handleMouseEnter}
        whileHover={!isMobile && !prefersReducedMotion ? { y: -6 } : {}}
        whileTap={!isMobile && !prefersReducedMotion ? { scale: 0.98 } : {}}
        transition={
          isMobile || prefersReducedMotion
            ? { type: "spring", stiffness: 400, damping: 30 }
            : { type: "spring", stiffness: 300, damping: 22 }
        }
        style={{
          perspective: "1200px",
          transform: isMobile || prefersReducedMotion
            ? undefined
            : `translate3d(${cursorProximity.x}px, ${cursorProximity.y}px, 0) rotateX(${rotation.x}deg) rotateY(${rotation.y}deg) translateZ(${depth.card}px)`,
        }}
        className="relative h-full perspective-1200"
      >
        <Link
          href={`/products/${product.slug}`}
          className="block relative h-full bg-[var(--color-surface)] border border-white/5 hover:border-[var(--color-purple)]/40 transition-colors duration-500 overflow-hidden"
        >
          <div className="relative w-full aspect-[4/5] overflow-hidden">
            <ProductImageStage
              src={product.image}
              alt={product.name}
              isMobile={isMobile}
              prefersReducedMotion={prefersReducedMotion}
              isHovered={isHovered}
              imageScale={imageScale}
              imageDepth={depth.image}
            />

            {/* Category Label */}
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: (index || 0) * 0.05 }}
              className="absolute top-4 left-4 bg-[var(--color-primary-dark)]/80 backdrop-blur-sm text-[#D4AF37] text-xs font-bold px-3 py-1.5 uppercase tracking-[0.2em] z-10 pointer-events-none"
            >
              {product.displayCategory || product.category}
            </motion.div>
          </div>

          {/* Accent top border on hover */}
          <motion.div
            className="absolute top-0 left-0 right-0 h-[2px] origin-left"
            style={{
              background: "linear-gradient(90deg, #D4AF37, #D41469, #7C3AED)",
            }}
            initial={{ scaleX: 0 }}
            animate={isHovered && !isMobile ? { scaleX: 1 } : { scaleX: 0 }}
            transition={{ duration: 0.4 }}
          />

          {/* Content */}
          <div className="p-6 flex flex-col bg-[var(--color-surface)]">
            <div className="text-[var(--color-text-secondary)] font-medium text-xs uppercase tracking-[0.2em] mb-2">
              {product.brand}
            </div>

            <h3
              className="font-heading text-3xl mb-3 transition-transform duration-300 line-clamp-1"
              style={{ color: "#D4AF37" }}
            >
              {product.name}
            </h3>

            <p className="text-[var(--color-text-secondary)] text-sm mb-6 line-clamp-2">
              {product.shortDescription}
            </p>

            {/* Magnetic CTA Button */}
            <div className="flex items-center justify-between mt-auto">
              <span className="font-heading text-xl text-white/30 tracking-wide">
                {product.productCode}
              </span>
              <motion.div
                className="relative w-9 h-9 rounded-full border border-white/10 flex items-center justify-center group-hover:bg-[#D4AF37] group-hover:border-transparent transition-all duration-300"
                animate={
                  isHovered && !isMobile && !prefersReducedMotion
                    ? { x: -5, y: -5 }
                    : { x: 0, y: 0 }
                }
                transition={{ type: "spring", stiffness: 400, damping: 20 }}
              >
                <ArrowRight
                  size={15}
                  className="text-[var(--color-text-secondary)] group-hover:text-[#050505] transition-colors duration-300"
                />
              </motion.div>
            </div>
          </div>
        </Link>
      </motion.div>
    </motion.div>
  );
}
