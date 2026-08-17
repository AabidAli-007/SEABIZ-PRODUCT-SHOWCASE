"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence, useAnimation } from "framer-motion";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { MagneticButton } from "@/components/MagneticButton";

function NavLogo() {
  const controls = useAnimation();

  useEffect(() => {
    const interval = setInterval(async () => {
      await controls.start({
        scale: [1, 1.05, 0.97, 1.03, 1],
        transition: { duration: 0.6, ease: "easeInOut" },
      });
    }, 10000);
    return () => clearInterval(interval);
  }, [controls]);

  return (
    <motion.div
      animate={controls}
      whileHover={{ scale: 1.1, transition: { duration: 0.25 } }}
      className="relative w-8 h-8 md:w-10 md:h-10 cursor-pointer"
    >
      <Image
        src="/brand/seabiz-logo-transparent.png"
        alt="SEABIZ"
        fill
        className="object-contain"
        priority
      />
    </motion.div>
  );
}

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "ABOUT", href: "/#about" },
    { name: "CATEGORIES", href: "/#categories" },
    { name: "PRODUCTS", href: "/products" },
    { name: "CONTACT", href: "/#contact" },
  ];

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-400",
          isScrolled
            ? "bg-[#050505]/90 backdrop-blur-md shadow-sm py-4 border-b border-white/5"
            : "bg-transparent py-6"
        )}
      >
        <div className="container mx-auto px-6 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 z-50 relative group">
            <NavLogo />
            <span
              className="font-heading text-3xl tracking-wide transition-colors"
              style={{ color: "#D4AF37" }}
            >
              SEABIZ
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-10">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-sm font-medium text-[var(--color-text-secondary)] hover:text-[#D4AF37] transition-colors relative group"
              >
                {link.name}
                <span className="absolute -bottom-2 left-0 w-0 h-[1px] bg-[#D4AF37] transition-all group-hover:w-full" />
              </Link>
            ))}
            <MagneticButton className="ml-4">
              <Link
                href="/products"
                className="px-6 py-2.5 text-sm font-bold transition-all hover:opacity-90"
                style={{
                  background: "#D4AF37",
                  color: "#050505",
                }}
              >
                VIEW PRODUCTS
              </Link>
            </MagneticButton>
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden z-50 relative p-2 text-[var(--color-text-primary)]"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-40 bg-[#050505] flex flex-col items-center justify-center px-6 md:hidden"
          >
            <nav className="flex flex-col items-start gap-8 w-full max-w-sm">
              {navLinks.map((link, i) => (
                <motion.div
                  key={link.name}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08 + 0.15 }}
                  className="w-full"
                >
                  <Link
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="font-heading text-5xl hover:text-[#D4AF37] transition-colors block border-b border-white/10 pb-4 text-[var(--color-text-primary)]"
                  >
                    {link.name}
                  </Link>
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="w-full mt-4"
              >
                <Link
                  href="/products"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="font-heading text-xl tracking-[0.15em] w-full text-center block py-5 text-[#050505] hover:opacity-90 transition-opacity"
                  style={{ background: "#D4AF37" }}
                >
                  VIEW PRODUCTS
                </Link>
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
