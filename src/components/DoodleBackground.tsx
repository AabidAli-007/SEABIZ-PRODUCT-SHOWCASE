"use client";
import { useEffect } from "react";
import { useScroll, useTransform, motion } from "framer-motion";
import CoffeeDoodle from "@/components/doodles/CoffeeDoodle";
import MegaphoneDoodle from "@/components/doodles/MegaphoneDoodle";
import GlobeDoodle from "@/components/doodles/GlobeDoodle";
import ArrowDoodle from "@/components/doodles/ArrowDoodle";
import GrowthChartDoodle from "@/components/doodles/GrowthChartDoodle";
import HandshakeDoodle from "@/components/doodles/HandshakeDoodle";

export default function DoodleBackground() {
  const { scrollY } = useScroll();
  const bgY = useTransform(scrollY, [0, 1000], [0, -20]);
  const midY = useTransform(scrollY, [0, 1000], [0, -40]);
  const fgY = useTransform(scrollY, [0, 1000], [0, -60]);

  useEffect(() => {
    // nothing for now; placeholder for future
  }, []);

  // respects prefers-reduced-motion through CSS / media queries in components
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      {/* background layer */}
      <motion.div style={{ y: bgY }} className="absolute inset-0 doodle-layer">
        <div className="absolute top-0 left-0 opacity-40 w-1/3 -translate-x-6 -translate-y-6">
          <GlobeDoodle />
        </div>
        <div className="absolute bottom-0 right-0 opacity-40 w-1/3 translate-x-6 translate-y-6">
          <CoffeeDoodle />
        </div>
      </motion.div>

      {/* midground layer */}
      <motion.div style={{ y: midY }} className="absolute inset-0 doodle-layer">
        <div className="absolute top-20 right-10 w-1/4 opacity-90">
          <MegaphoneDoodle />
        </div>
        <div className="absolute left-6 top-40 w-1/5 opacity-90">
          <GrowthChartDoodle />
        </div>
      </motion.div>

      {/* foreground accents */}
      <motion.div style={{ y: fgY }} className="absolute inset-0 doodle-layer">
        <div className="absolute left-12 bottom-20 w-40 opacity-80">
          <HandshakeDoodle />
        </div>
        <div className="absolute right-24 top-28 w-36 opacity-80">
          <ArrowDoodle />
        </div>
      </motion.div>
    </div>
  );
}
