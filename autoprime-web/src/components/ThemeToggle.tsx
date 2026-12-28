import { useEffect, useState } from "react";
import { getColorMode, setColorMode, type ColorMode } from "@/config/theme";

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

export default function ThemeToggle({ className = "", showLabel = false }: ThemeToggleProps) {
  const [mode, setMode] = useState<ColorMode>(() => getColorMode());

  useEffect(() => {
    const synchroniser = () => setMode(getColorMode());
    window.addEventListener("autoprime:color-mode-updated", synchroniser);
    window.addEventListener("storage", synchroniser);
    return () => {
      window.removeEventListener("autoprime:color-mode-updated", synchroniser);
      window.removeEventListener("storage", synchroniser);
    };
  }, []);

  const modeSuivant = mode === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      onClick={() => setColorMode(modeSuivant)}
      aria-label={`Activer le thème ${modeSuivant === "dark" ? "sombre" : "clair"}`}
      aria-pressed={mode === "dark"}
      title={`Passer au thème ${modeSuivant === "dark" ? "sombre" : "clair"}`}
      className={`inline-flex min-h-10 min-w-10 items-center justify-center gap-2 rounded-template border border-border-standard bg-white px-3 text-text-primary transition-colors hover:bg-brand-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red ${className}`}
    >
      <span className="material-symbols-outlined text-xl" aria-hidden="true">
        {mode === "dark" ? "light_mode" : "dark_mode"}
      </span>
      {showLabel && <span className="text-sm font-semibold">{mode === "dark" ? "Thème clair" : "Thème sombre"}</span>}
    </button>
  );
}