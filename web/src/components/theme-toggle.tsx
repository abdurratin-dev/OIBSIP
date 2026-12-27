"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export function ThemeToggle() {
  const { setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Prevent hydration mismatch
  if (!mounted) {
    return (
      <button
        type="button"
        aria-label="Toggle theme"
        disabled
        className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground opacity-70"
      >
        <Sun size={19} />
      </button>
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      title={`Switch to ${isDark ? "light" : "dark"} mode`}
      className="
        group relative flex h-10 w-10 items-center justify-center
        overflow-hidden rounded-xl
        border border-border
        bg-card text-foreground
        shadow-sm
        transition-all duration-300
        hover:border-primary/50
        hover:bg-primary/10
        hover:shadow-md
        active:scale-95
        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-primary
        focus-visible:ring-offset-2
      "
    >
      <span className="relative flex items-center justify-center">
        {isDark ? (
          <Sun
            size={19}
            strokeWidth={2}
            className="rotate-0 scale-100 text-amber-500 transition-all duration-300 group-hover:rotate-45"
          />
        ) : (
          <Moon
            size={19}
            strokeWidth={2}
            className="rotate-0 scale-100 text-primary transition-all duration-300 group-hover:-rotate-12"
          />
        )}
      </span>
    </button>
  );
}