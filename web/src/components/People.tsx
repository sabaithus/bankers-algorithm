import { AVATAR_AIDOS, AVATAR_YERASSYL } from "../data/avatars";

export const PEOPLE = {
  Yerassyl: { name: "Tashkenov Yerassyl", role: "Algorithm, correctness, web version", id: "2025510109", img: AVATAR_YERASSYL },
  Aidos: { name: "Rysbek Aidos", role: "Simulation, experiments, real data", id: "2025510075", img: AVATAR_AIDOS },
} as const;

export function Avatar({ who, size = 44, className = "" }: { who: "Yerassyl" | "Aidos"; size?: number; className?: string }) {
  return <img src={PEOPLE[who].img} alt={PEOPLE[who].name} width={size} height={size} className={`avatar ${className}`} style={{ width: size, height: size }} />;
}

/** Engraved guilloche rosette, drawn once as SVG */
export function Rosette({ size = 420, className = "" }: { size?: number; className?: string }) {
  const rings = [];
  for (let k = 0; k < 3; k++) {
    const R = 46 - k * 12, n = 36 - k * 8, pts: string[] = [];
    for (let a = 0; a <= 720; a++) {
      const t = (a / 720) * Math.PI * 2, r = R + (5 - k) * Math.sin(n * t) * Math.cos(3 * t);
      pts.push(`${(50 + r * Math.cos(t)).toFixed(2)},${(50 + r * Math.sin(t)).toFixed(2)}`);
    }
    rings.push(<polyline key={k} points={pts.join(" ")} fill="none" stroke="currentColor" strokeWidth={0.22} />);
  }
  const petals = Array.from({ length: 24 }, (_, i) => <ellipse key={i} cx="50" cy="50" rx="44" ry="15" fill="none" stroke="currentColor" strokeWidth={0.12} transform={`rotate(${i * 7.5} 50 50)`} />);
  return <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden>{petals}{rings}<circle cx="50" cy="50" r="49" fill="none" stroke="currentColor" strokeWidth={0.3} /><circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth={0.12} /></svg>;
}
