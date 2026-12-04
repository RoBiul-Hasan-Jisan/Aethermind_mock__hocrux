import { useEffect, useState } from "react";

export type SaathiTheme = "dark" | "light";

const STORAGE_KEY = "saathi.dashboard-theme";

export function useSaathiTheme(defaultTheme: SaathiTheme) {
  const [theme, setTheme] = useState<SaathiTheme>(defaultTheme);

  useEffect(() => {
    const savedTheme = localStorage.getItem(STORAGE_KEY);
    if (savedTheme === "light" || savedTheme === "dark") setTheme(savedTheme);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem(STORAGE_KEY, nextTheme);
  };

  return { theme, toggleTheme };
}
