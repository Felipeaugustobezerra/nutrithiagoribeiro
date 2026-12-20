"use client";

import { motion } from "framer-motion";

interface FadeInProps {
  children: React.ReactNode;
  delay?: number;
  immediate?: boolean;
}

export function FadeIn({
  children,
  delay = 0,
  immediate = false,
}: FadeInProps) {
  return (
    <motion.div
      className="fade-in"
      initial={immediate ? false : { opacity: 0, y: 40 }}
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{
        once: true,
      }}
      transition={{
        duration: 0.8,
        delay,
        ease: "easeOut",
      }}
    >
      {children}
    </motion.div>
  );
}
