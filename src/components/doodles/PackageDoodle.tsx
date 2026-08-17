"use client";
import { motion } from "framer-motion";

export default function PackageDoodle({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 160 160" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g opacity="0.1" stroke="#F4E7D0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <motion.path
          d="M30 55 L80 30 L130 55 L80 80 Z"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.6 }}
        />
        <motion.path
          d="M30 55v55l50 25V80"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.4, delay: 0.2 }}
        />
        <motion.path
          d="M130 55v55l-50 25"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.4, delay: 0.2 }}
        />
        <path d="M55 42l50 25" stroke="#D41469" strokeWidth="1.6" />
      </g>
    </svg>
  );
}
