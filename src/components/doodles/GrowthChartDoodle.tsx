"use client";
import { motion } from "framer-motion";

export default function GrowthChartDoodle({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 160 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g opacity="0.11" stroke="#A7A2AA" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 90h140" />
        <motion.path d="M20 70 L48 52 L76 60 L104 38 L132 30" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4 }} stroke="#D41469" />
        <circle cx="132" cy="30" r="4" fill="#D41469" />
      </g>
    </svg>
  );
}
