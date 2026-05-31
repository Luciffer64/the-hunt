import { motion } from 'framer-motion';

const motes = Array.from({ length: 34 }, (_, index) => ({
  id: index,
  left: `${(index * 29) % 100}%`,
  top: `${(index * 47) % 100}%`,
  delay: (index % 9) * 0.42,
  duration: 7 + (index % 7),
  size: 1 + (index % 4) * 0.45
}));

export function Atmosphere() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden">
      <div className="absolute inset-0 tactical-vignette" />
      <div className="absolute inset-0 tactical-grid" />
      <div className="absolute inset-0 tactical-grain" />
      {motes.map((mote) => (
        <motion.span
          key={mote.id}
          className="absolute rounded-full bg-hunt-gold/45 shadow-[0_0_12px_rgba(214,168,79,0.45)]"
          style={{ left: mote.left, top: mote.top, width: mote.size, height: mote.size }}
          animate={{
            opacity: [0, 0.52, 0],
            y: [18, -34],
            x: [0, mote.id % 2 === 0 ? 9 : -9],
            scale: [0.6, 1, 0.72]
          }}
          transition={{
            duration: mote.duration,
            delay: mote.delay,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
        />
      ))}
    </div>
  );
}
