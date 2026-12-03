'use client';
import type { RefObject } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { useReducedMotion } from '@/lib/use-reduced-motion';
export default function MotionType({
  containerRef,
}: {
  containerRef: RefObject<HTMLDivElement | null>;
}) {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });
  const x = useTransform(scrollYProgress, [0, 1], ['5%', '-18%']);
  return <motion.div style={reduced ? {} : { x }}>LEARN. GROW. INSPIRE. ACHIEVE.</motion.div>;
}
