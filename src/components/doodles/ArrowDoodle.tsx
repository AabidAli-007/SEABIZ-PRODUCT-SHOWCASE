"use client";
import { motion } from "framer-motion";

export default function ArrowDoodle({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 120 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g opacity="0.14" stroke="#FF4D1F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <motion.path d="M4 20 C30 20, 60 8, 100 8" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6 }} />
        <motion.path d="M96 6 l12 6 -12 6" initial={{ x: 6 }} animate={{ x: 0 }} transition={{ duration: 0.8, delay: 0.3 }} />
      </g>
    </svg>
  );
}
