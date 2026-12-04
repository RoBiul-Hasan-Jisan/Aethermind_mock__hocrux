import { useEffect, useState } from "react";

export type SaathiTheme = "dark" | "light";

const STORAGE_KEY = "saathi.dashboard-theme";

export function useSaathiTheme(defaultTheme: SaathiTheme) {
  const [theme, setTheme] = useState<SaathiTheme>(defaultTheme);

  useEffect(() => {
    const savedTheme = localStorage.getItem(STORAGE_KEY);
    const nextTheme = savedTheme === "light" || savedTheme === "dark" ? savedTheme : defaultTheme;
    setTheme(nextTheme);
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
  }, [defaultTheme]);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem(STORAGE_KEY, nextTheme);
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
  };

  return { theme, toggleTheme };
}
