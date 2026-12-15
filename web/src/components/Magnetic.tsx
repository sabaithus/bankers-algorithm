import { motion, useMotionValue, useSpring } from "framer-motion";
import type { ReactNode } from "react";
/** Button that is pulled towards the cursor. */
export function Magnetic({ children, onClick, className = "" }: { children: ReactNode; onClick?: () => void; className?: string }) {
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 15 }), sy = useSpring(y, { stiffness: 220, damping: 15 });
  return (
    <motion.button className={className} style={{ x: sx, y: sy }} onClick={onClick}
      onPointerMove={e => { const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left - r.width / 2) * 0.35); y.set((e.clientY - r.top - r.height / 2) * 0.45); }}
      onPointerLeave={() => { x.set(0); y.set(0); }} whileTap={{ scale: 0.96 }}>
      {children}
    </motion.button>
  );
}
