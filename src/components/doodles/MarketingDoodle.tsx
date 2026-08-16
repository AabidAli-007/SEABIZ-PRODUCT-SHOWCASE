"use client";
import { motion } from "framer-motion";

export default function MarketingDoodle({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 800 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid meet"
    >
      <g opacity="0.09">
        <motion.path
          d="M20 200 C120 80, 280 80, 380 200 S640 320, 740 200"
          stroke="#F4E7D0"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2.5, ease: "easeInOut" }}
        />
        <motion.circle cx="120" cy="80" r="14" fill="none" stroke="#7C3AED" strokeWidth={2} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2 }} />
        <circle cx="120" cy="80" r="4" fill="#7C3AED" opacity="0.06" />
        <rect x="560" y="40" width="90" height="60" rx="6" fill="#D41469" opacity="0.04" />
        <path d="M200 300 l20 -30 l20 30" stroke="#E7B8FF" strokeWidth={2} fill="none" opacity="0.05" />
      </g>
    </svg>
  );
}
