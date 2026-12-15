import { useEffect, useState } from "react";
import { save } from "../lib/store";
export function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  useEffect(() => { document.documentElement.classList.toggle("dark", dark); save("bk-theme", dark ? "dark" : "light"); }, [dark]);
  return { dark, toggle: () => setDark(d => !d) };
}
