import { motion } from 'framer-motion';

/** Scroll-triggered reveal wrapper (fades + rises once when it enters view). */
export default function Reveal({ children, delay = 0, className, y = 28 }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, delay, ease: [0.22, 0.8, 0.32, 1] }}
    >
      {children}
    </motion.div>
  );
}
