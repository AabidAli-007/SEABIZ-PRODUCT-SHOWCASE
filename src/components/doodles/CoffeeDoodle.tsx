"use client";
import { motion } from "framer-motion";

export default function CoffeeDoodle({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g opacity="0.09" stroke="#F4E7D0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <motion.path d="M30 120c0-30 40-40 70-40s70 10 70 40" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.8 }} />
        <motion.path d="M110 60c10 8 10 24 0 32" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, delay: 0.2 }} />
        <path d="M60 120c0 8 8 16 20 16h40c12 0 20-8 20-16" />
        <path d="M140 92c10 0 18-8 18-18" />
      </g>
    </svg>
  );
}
