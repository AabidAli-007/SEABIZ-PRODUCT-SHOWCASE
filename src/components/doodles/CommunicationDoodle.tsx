"use client";
import { motion } from "framer-motion";

export default function CommunicationDoodle({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 180 140" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g opacity="0.1" stroke="#7C3AED" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {/* speech bubble */}
        <motion.path
          d="M20 20h90a10 10 0 0 1 10 10v40a10 10 0 0 1-10 10H70l-22 20v-20H20a10 10 0 0 1-10-10V30a10 10 0 0 1 10-10z"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.8 }}
        />
        {/* second bubble, smaller */}
        <motion.path
          d="M118 56h34a8 8 0 0 1 8 8v22a8 8 0 0 1-8 8h-10l4 14-20-14h-8a8 8 0 0 1-8-8V64a8 8 0 0 1 8-8z"
          stroke="#D41469"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.4, delay: 0.3 }}
        />
        {/* text lines */}
        <path d="M34 40h60" strokeWidth="1.4" />
        <path d="M34 54h40" strokeWidth="1.4" />
      </g>
    </svg>
  );
}
