"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import type { Product } from "@/data/products";
import { useState, useEffect } from "react";
import type { MouseEvent } from "react";

interface FeaturedProps {
  products: Product[];
}

const brandOrder = [
  "JACOBS",
  "MARS",
  "QUALITY STREET",
  "NESCAFÉ",
  "MILO",
  "KITKAT",
  "NESQUIK",
  "NIVEA",
  "NIDO",
  "LIPTON",
  "COFFEE-MATE",
  "NUTELLA",
];

function normalizeForMatch(s: string) {
  return s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

export function FeaturedProducts({ products }: FeaturedProps) {
  const matched: Product[] = [];

  for (const brand of brandOrder) {
    const target = normalizeForMatch(brand);
    const found = products.find((p) => {
      if (!p.brand) return false;
      const pb = normalizeForMatch(p.brand);
      // exact include or exact match
      return pb.includes(target) || target.includes(pb);
    });
    if (found) matched.push(found);
  }

  if (matched.length === 0) return null;

  return (
    <section id="featured" className="mb-20">
      <div className="mb-8">
        <p className="text-sm font-bold tracking-widest text-[var(--color-magenta)]">SEABIZ SELECT</p>
        <h2 className="font-heading text-5xl md:text-6xl text-[var(--color-text-primary)]">FEATURED PRODUCTS</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {matched.map((product, i) => {
          // vary sizes for editorial layout
          const sizeClass = i === 0 ? "md:col-span-5" : i % 3 === 1 ? "md:col-span-4" : "md:col-span-3";
          return (
            <motion.div
              key={product.slug}
              className={`${sizeClass} col-span-1`}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: i * 0.08 }}
            >
              <Link href={`/products/${product.slug}`} className="group block">
                <FeaturedCard product={product} index={i} />
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

function FeaturedCard({ product, index }: { product: Product; index: number }) {
  // Desktop-only 3D tilt: use mouse position to create subtle rotateX/rotateY
  const [transform, setTransform] = useState('');
  const [isHoverSupported, setIsHoverSupported] = useState(() => {
    try {
      return typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    // keep the state in sync if environment changes (rare)
    try {
      if (typeof window !== 'undefined' && window.matchMedia) {
        const q = window.matchMedia('(hover: hover) and (pointer: fine)');
        const handler = () => setIsHoverSupported(q.matches);
        type LegacyMediaQueryList = MediaQueryList & { addListener?: (listener: (this: MediaQueryList, ev: MediaQueryListEvent) => void) => void; removeListener?: (listener: (this: MediaQueryList, ev: MediaQueryListEvent) => void) => void; };
        const legacy = q as LegacyMediaQueryList;
        if (q.addEventListener) {
          q.addEventListener('change', handler);
        } else if (legacy.addListener) {
          // older browsers
          legacy.addListener(handler);
        }
        return () => {
          if (q.removeEventListener) {
            q.removeEventListener('change', handler);
          } else if (legacy.removeListener) {
            legacy.removeListener(handler);
          }
        };
      }
    } catch {
      // ignore
    }
  }, []);

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!isHoverSupported) return;
    const el = e.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const px = (dx / rect.width) * 20; // scale down
    const py = (dy / rect.height) * 20;
    const rx = -py;
    const ry = px;
    setTransform(`perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.02)`);
  };

  const onLeave = () => setTransform('perspective(900px) rotateX(0deg) rotateY(0deg) scale(1)');

  return (
    <div
      className="relative bg-[var(--color-surface)] border border-white/5 p-6 h-full flex flex-col justify-center items-center overflow-hidden"
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ transform }}
      role="group"
    >
      <div className="relative w-full" style={{ paddingTop: '100%' }}>
        <Image
          src={product.image || '/products/other/default.jpg'}
          alt={product.name}
          fill
          className="object-contain transition-transform duration-300 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 33vw"
          priority={index < 6}
        />
      </div>

      <div className="mt-6 text-center">
        <div className="text-xs text-[var(--color-text-secondary)] uppercase tracking-[0.2em] mb-2">{product.brand}</div>
        <h3 className="font-heading text-2xl text-[var(--color-text-primary)] line-clamp-2">{product.name}</h3>
      </div>
    </div>
  );
}

