"use client";
import { useScroll, useTransform, motion } from "framer-motion";
import { useReducedMotion } from "@/lib/use-pointer-fine";
import CoffeeDoodle from "@/components/doodles/CoffeeDoodle";
import MegaphoneDoodle from "@/components/doodles/MegaphoneDoodle";
import GlobeDoodle from "@/components/doodles/GlobeDoodle";
import ArrowDoodle from "@/components/doodles/ArrowDoodle";
import GrowthChartDoodle from "@/components/doodles/GrowthChartDoodle";
import HandshakeDoodle from "@/components/doodles/HandshakeDoodle";
import PackageDoodle from "@/components/doodles/PackageDoodle";
import ShippingDoodle from "@/components/doodles/ShippingDoodle";
import CommunicationDoodle from "@/components/doodles/CommunicationDoodle";
import StrategyDoodle from "@/components/doodles/StrategyDoodle";

/**
 * Hand-drawn marketing / FMCG doodle field. Three parallax layers of very
 * low-opacity line-art (coffee, package, globe, growth chart, megaphone,
 * handshake, strategy arrows, communication, shipping). Parallax is skipped
 * entirely when the user prefers reduced motion.
 */
export default function DoodleBackground() {
  const prefersReducedMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const bgY = useTransform(scrollY, [0, 1200], [0, prefersReducedMotion ? 0 : -24]);
  const midY = useTransform(scrollY, [0, 1200], [0, prefersReducedMotion ? 0 : -48]);
  const fgY = useTransform(scrollY, [0, 1200], [0, prefersReducedMotion ? 0 : -72]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {/* background layer: globe, coffee, package */}
      <motion.div style={{ y: bgY }} className="absolute inset-0 doodle-layer">
        <div className="absolute top-0 left-0 w-1/3 -translate-x-6 -translate-y-6">
          <GlobeDoodle />
        </div>
        <div className="absolute bottom-0 right-0 w-1/3 translate-x-6 translate-y-6">
          <CoffeeDoodle />
        </div>
        <div className="absolute top-1/2 right-4 w-1/4 -translate-y-1/2">
          <PackageDoodle />
        </div>
      </motion.div>

      {/* midground layer: megaphone, growth chart, shipping */}
      <motion.div style={{ y: midY }} className="absolute inset-0 doodle-layer">
        <div className="absolute top-20 right-10 w-1/4">
          <MegaphoneDoodle />
        </div>
        <div className="absolute left-6 top-40 w-1/5">
          <GrowthChartDoodle />
        </div>
        <div className="absolute bottom-24 left-1/3 w-1/4">
          <ShippingDoodle />
        </div>
      </motion.div>

      {/* foreground accents: handshake, arrows, strategy, communication */}
      <motion.div style={{ y: fgY }} className="absolute inset-0 doodle-layer">
        <div className="absolute left-12 bottom-20 w-40">
          <HandshakeDoodle />
        </div>
        <div className="absolute right-24 top-28 w-36">
          <ArrowDoodle />
        </div>
        <div className="absolute right-10 bottom-10 w-40">
          <StrategyDoodle />
        </div>
        <div className="absolute left-1/4 top-2/3 w-40">
          <CommunicationDoodle />
        </div>
      </motion.div>
    </div>
  );
}
