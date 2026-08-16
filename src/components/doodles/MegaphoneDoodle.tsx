"use client";
import { motion } from "framer-motion";

export default function MegaphoneDoodle({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 200 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g opacity="0.11" stroke="#A7A2AA" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <motion.path d="M10 60h60l30-20v60L70 80H10z" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2 }} />
        <motion.path d="M110 30c10 4 18 12 18 30s-8 26-18 30" initial={{ x: -6 }} animate={{ x: 0 }} transition={{ duration: 1.6 }} />
        <path d="M8 58v4" />
      </g>
    </svg>
  );
}
