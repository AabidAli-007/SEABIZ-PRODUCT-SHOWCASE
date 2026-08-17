"use client";
import { motion } from "framer-motion";

export default function ShippingDoodle({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 200 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g opacity="0.1" stroke="#A7A2AA" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {/* hull */}
        <motion.path
          d="M20 80h160l-14 24H34z"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.6 }}
        />
        {/* container */}
        <path d="M46 80V54h50v26" />
        <path d="M70 54V80" />
        {/* mast + flag */}
        <motion.path
          d="M140 80V30"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1, delay: 0.3 }}
        />
        <path d="M140 30l24 10-24 10" stroke="#D41469" strokeWidth="1.6" />
        {/* waves */}
        <motion.path
          d="M10 104c10-6 20-6 30 0s20 6 30 0 20-6 30 0 20 6 30 0 20-6 30 0"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2, delay: 0.4 }}
        />
      </g>
    </svg>
  );
}
