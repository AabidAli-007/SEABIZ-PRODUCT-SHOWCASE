"use client";
import { motion } from "framer-motion";

export default function StrategyDoodle({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 160 140" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g opacity="0.1" stroke="#F4E7D0" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {/* center target */}
        <circle cx="80" cy="70" r="10" />
        <circle cx="80" cy="70" r="22" opacity="0.6" />
        {/* diverging strategy arrows converging on target */}
        <motion.path
          d="M14 20c30 6 50 24 60 44"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.4 }}
        />
        <path d="M62 58l14 8-2 -16" stroke="#D41469" strokeWidth="1.6" />

        <motion.path
          d="M146 24c-28 8-46 26-54 44"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.4, delay: 0.2 }}
        />
        <path d="M96 60l-12 10 2 -16" stroke="#7C3AED" strokeWidth="1.6" />

        <motion.path
          d="M22 130c26-10 42-28 50-46"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.4, delay: 0.4 }}
        />
        <path d="M68 88l16 2 -8 -14" />
      </g>
    </svg>
  );
}
