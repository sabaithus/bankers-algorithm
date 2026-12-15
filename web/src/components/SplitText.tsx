import { motion, useReducedMotion } from "framer-motion";
/** Headline that appears word by word, letter by letter. */
export function SplitText({ text, className = "", delay = 0, accentWords = [] as string[] }: { text: string; className?: string; delay?: number; accentWords?: string[] }) {
  const reduce = useReducedMotion();
  let k = 0;
  return (
    <span className={className} aria-label={text}>
      {text.split(" ").map((w, wi) => (
        <span key={wi} aria-hidden className="inline-block whitespace-nowrap mr-[0.25em]">
          {[...w].map((ch, ci) => {
            const i = k++;
            return (
              <motion.span key={ci} className={"inline-block " + (accentWords.includes(w) ? "text-safe" : "")}
                initial={reduce ? false : { y: "0.9em", opacity: 0, filter: "blur(8px)" }}
                animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                transition={{ delay: delay + i * 0.025, type: "spring", stiffness: 260, damping: 24, filter: { delay: delay + i * 0.025, type: "tween", duration: 0.45 }, opacity: { delay: delay + i * 0.025, type: "tween", duration: 0.35 } }}>
                {ch}
              </motion.span>
            );
          })}
        </span>
      ))}
    </span>
  );
}
