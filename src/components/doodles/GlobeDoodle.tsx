"use client";
import { motion } from "framer-motion";

export default function GlobeDoodle({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g opacity="0.08" stroke="#7C3AED" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <motion.circle cx="100" cy="100" r="48" initial={{ rotate: 0 }} animate={{ rotate: 6 }} transition={{ duration: 20, repeat: Infinity, ease: "linear" }} />
        <path d="M52 100h96" />
        <path d="M100 52c10 10 10 36 0 96" />
        <path d="M100 148c-10-10-10-36 0-96" />
      </g>
    </svg>
  );
}
