"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

interface SectionHeadingProps {
  eyebrow: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  align?: "center" | "left";
  children?: React.ReactNode;
}

export function SectionHeading({ eyebrow, title, description, icon, align = "center", children }: SectionHeadingProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [30, -30]);

  return (
    <motion.div
      ref={ref}
      style={{ y }}
      initial={{ opacity: 0, filter: "blur(10px)" }}
      whileInView={{ opacity: 1, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className={`flex flex-col gap-4 ${align === "center" ? "items-center text-center" : "items-start"} md:flex-row md:items-end md:justify-between md:text-left`}
    >
      <div className={`flex max-w-2xl flex-col gap-3 ${align === "center" ? "items-center md:items-start" : ""}`}>
        <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-violet-400 uppercase">
          {icon}
          {eyebrow}
        </span>
        <h2 className="text-3xl leading-tight font-semibold tracking-[-0.035em] text-balance sm:text-4xl md:text-5xl">
          <span className="text-shine">{title}</span>
        </h2>
        {description && <p className="max-w-xl text-pretty text-muted">{description}</p>}
      </div>
      {children}
    </motion.div>
  );
}
