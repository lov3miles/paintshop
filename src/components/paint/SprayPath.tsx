import { motion, useReducedMotion } from 'motion/react';

type Props = {
  d: string;
  color: string;
  width?: number;
  delay?: number;
  duration?: number;
  className?: string;
  /** Рисовать при появлении на экране (иначе — сразу при загрузке) */
  onView?: boolean;
};

/** Линия «из баллончика»: прорисовывается по ходу, края в мелких брызгах */
export function SprayPath({ d, color, width = 10, delay = 0, duration = 1.1, onView = true }: Props) {
  const reduce = useReducedMotion();
  const target = { pathLength: 1, opacity: 1 };
  return (
    <motion.path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      filter="url(#spray)"
      initial={reduce ? false : { pathLength: 0, opacity: 0 }}
      {...(onView ? { whileInView: target, viewport: { once: true, margin: '0px 0px -10% 0px' } } : { animate: target })}
      transition={{ pathLength: { duration, delay, ease: [0.6, 0.05, 0.3, 1] }, opacity: { duration: 0.01, delay } }}
    />
  );
}
