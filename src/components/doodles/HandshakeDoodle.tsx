"use client";
import { motion } from "framer-motion";

export default function HandshakeDoodle({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 160 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g opacity="0.11" stroke="#F7F3E8" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <motion.path d="M20 60c18-10 34-14 50-10s28 14 50 8" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6 }} />
        <path d="M60 70c8 6 20 6 28 0" />
      </g>
    </svg>
  );
}
