"use client";

import { motion, type Variants } from "motion/react";
import type { ReactNode } from "react";

interface HeroIntroProps {
  cover: ReactNode;
  avatar: ReactNode;
  pill: ReactNode;
  identity: ReactNode;
  handle: ReactNode;
  intro: ReactNode;
  actions: ReactNode;
}

const ease = [0.22, 1, 0.36, 1] as const;

const coverVariants: Variants = {
  hidden: { clipPath: "inset(0 0 100% 0 round 18px)", scale: 1.04, opacity: 0.6 },
  show: { clipPath: "inset(0 0 0% 0 round 18px)", scale: 1, opacity: 1, transition: { duration: 0.75, ease } },
};

const avatarVariants: Variants = {
  hidden: { opacity: 0, scale: 0.88 },
  show: { opacity: 1, scale: 1, transition: { duration: 0.5, ease, delay: 0.35 } },
};

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.45 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease } },
};

/** One-time choreographed entrance. Each slot is server-rendered content passed in from hero.tsx. */
export function HeroIntro({ cover, avatar, pill, identity, handle, intro, actions }: HeroIntroProps) {
  return (
    <motion.div initial="hidden" animate="show" className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-10 -top-16 h-72 bg-[radial-gradient(55%_60%_at_50%_0%,rgb(var(--glow)/0.22),transparent_72%)]"
      />
      <motion.div variants={coverVariants} className="relative">
        {cover}
      </motion.div>

      <div className="relative -mt-11 flex flex-wrap items-end justify-between gap-4 px-4 sm:-mt-12 sm:px-6">
        <motion.div variants={avatarVariants}>{avatar}</motion.div>
        <motion.div variants={stagger} className="pb-1">
          <motion.div variants={item}>{pill}</motion.div>
        </motion.div>
      </div>

      <motion.div variants={stagger} className="mt-6 space-y-5 sm:px-1">
        <motion.div variants={item} className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          {identity}
          {handle}
        </motion.div>
        <motion.div variants={item}>{intro}</motion.div>
        <motion.div variants={item}>{actions}</motion.div>
      </motion.div>
    </motion.div>
  );
}
