"use client";

import { motion, useAnimation } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { useEffect } from "react";
import { company } from "@/data/company";
import { MagneticButton } from "@/components/MagneticButton";

function AnimatedLogo() {
  const controls = useAnimation();

  // Play handshake animation on mount, then occasionally repeat
  useEffect(() => {
    const playSequence = async () => {
      await controls.start({
        opacity: 1,
        scale: 1,
        y: 0,
        transition: { duration: 0.9, ease: "easeOut" },
      });
      await new Promise((r) => setTimeout(r, 1200));
      // Subtle "handshake" pulse: gentle scale bounce
      await controls.start({
        scale: [1, 1.06, 0.97, 1.04, 1],
        transition: { duration: 0.7, ease: "easeInOut" },
      });
    };

    playSequence();

    // Repeat every 8 seconds
    const interval = setInterval(async () => {
      await controls.start({
        scale: [1, 1.06, 0.97, 1.04, 1],
        transition: { duration: 0.7, ease: "easeInOut" },
      });
    }, 8000);

    return () => clearInterval(interval);
  }, [controls]);

  return (
    <motion.div
      className="relative group cursor-pointer"
      initial={{ opacity: 0, y: -20, scale: 0.85 }}
      animate={controls}
      whileHover={{
        scale: 1.08,
        transition: { duration: 0.3, ease: "easeOut" },
      }}
    >
      {/* Glow ring behind logo */}
      <motion.div
        className="absolute inset-0 rounded-full bg-gradient-to-tr from-[var(--color-magenta)] via-[var(--color-purple)] to-[#D4AF37] blur-xl opacity-0 group-hover:opacity-40"
        animate={{
          opacity: [0, 0.2, 0],
          scale: [1, 1.2, 1],
        }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative w-20 h-20 md:w-28 md:h-28 drop-shadow-2xl">
        <Image
          src="/brand/seabiz-logo-transparent.png"
          alt="SEABIZ — Shaking Hands, Connecting Worlds"
          fill
          className="object-contain"
          priority
        />
      </div>
    </motion.div>
  );
}

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center pt-28 pb-20 overflow-hidden bg-[var(--color-primary-dark)]">
      {/* ── Atmospheric Background ── */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 150, repeat: Infinity, ease: "linear" }}
          className="absolute -top-[20%] -right-[10%] w-[80vw] h-[80vw] border border-white/5 rounded-full"
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 200, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-[20%] -left-[10%] w-[60vw] h-[60vw] border border-[var(--color-purple)]/10 rounded-full"
        />
        <motion.div
          animate={{ scale: [1, 1.05, 1], opacity: [0.08, 0.18, 0.08] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/3 left-1/4 w-96 h-96 bg-[var(--color-magenta)]/20 rounded-full blur-[100px]"
        />
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.04, 0.12, 0.04] }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-[var(--color-purple)]/15 rounded-full blur-[120px]"
        />
        {/* Gold glow accent */}
        <motion.div
          animate={{ opacity: [0, 0.08, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 4 }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[300px] bg-[#D4AF37]/20 rounded-full blur-[80px]"
        />
      </div>

      <div className="container mx-auto px-6 relative z-10 w-full">
        {/* ── Top Meta Row ── */}
        <div className="w-full flex justify-between items-start mb-16 md:mb-20">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex flex-col items-start gap-3"
          >
            <AnimatedLogo />
            <span className="text-[var(--color-text-secondary)] font-bold text-xs tracking-[0.25em] uppercase mt-1">
              PRODUCT MARKETING / FMCG
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="text-right flex flex-col items-end pt-2"
          >
            {/* Gold year accent */}
            <span
              className="font-heading text-4xl md:text-5xl"
              style={{ color: "#D4AF37" }}
            >
              2026
            </span>
            <span className="text-[var(--color-orange)] font-bold text-xs tracking-[0.25em] uppercase mt-1">
              GLOBAL
            </span>
          </motion.div>
        </div>

        {/* ── Main Editorial Heading ── */}
        <div className="relative max-w-6xl">
          {/* Ghost watermark */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.04 }}
            transition={{ duration: 2, delay: 0.8 }}
            className="absolute -top-16 -left-6 font-heading text-[28vw] leading-none tracking-tighter text-white pointer-events-none select-none whitespace-nowrap"
          >
            FMCG
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -60 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
          >
            {/* Gold SEABIZ accent line */}
            <p
              className="font-heading text-2xl md:text-3xl tracking-[0.3em] mb-4"
              style={{ color: "#D4AF37" }}
            >
              — SEABIZ —
            </p>

            <h1 className="font-heading leading-[0.85] tracking-tight relative z-10">
              <span className="block text-[13vw] sm:text-[11vw] md:text-[8rem] lg:text-[9.5rem] text-[var(--color-text-primary)]">
                PRODUCTS
              </span>
              <span className="block text-[13vw] sm:text-[11vw] md:text-[8rem] lg:text-[9.5rem] ml-8 md:ml-16 text-[var(--color-text-secondary)]">
                THAT
              </span>
              {/* Gradient on "MOVE." */}
              <span
                className="block text-[13vw] sm:text-[11vw] md:text-[8rem] lg:text-[9.5rem] ml-16 md:ml-32"
                style={{
                  backgroundImage:
                    "linear-gradient(90deg, #D4AF37 0%, #D41469 45%, #7C3AED 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                MOVE.
              </span>
            </h1>
          </motion.div>
        </div>

        {/* ── Bottom CTA Row ── */}
        <div className="mt-16 md:mt-24 w-full flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
            className="text-[var(--color-text-secondary)] max-w-md font-medium leading-relaxed"
          >
            {company.tagline} &mdash; Bridging the gap between quality products
            and dynamic markets with a curated FMCG portfolio.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.8, ease: "easeOut" }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <MagneticButton>
              <Link
                href="/products"
                className="group relative inline-flex items-center justify-center px-10 py-5 font-heading tracking-[0.15em] text-xl text-[#050505] overflow-hidden transition-all"
                style={{ background: "#D4AF37" }}
              >
                <span className="relative z-10 group-hover:text-white transition-colors duration-300">
                  EXPLORE CATALOGUE
                </span>
                <div className="absolute inset-0 h-full w-0 bg-[var(--color-magenta)] transition-all duration-300 ease-out group-hover:w-full z-0" />
              </Link>
            </MagneticButton>
            <Link
              href="/#contact"
              className="inline-flex items-center justify-center px-10 py-5 font-heading tracking-[0.15em] text-xl border border-white/20 text-[var(--color-text-primary)] hover:border-[var(--color-magenta)] hover:text-[var(--color-magenta)] transition-all"
            >
              CONTACT SEABIZ
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
