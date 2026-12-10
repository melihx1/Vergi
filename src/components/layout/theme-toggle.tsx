"use client";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  return (
    <button
      type="button"
      aria-label={dark ? "Açık temaya geç" : "Koyu temaya geç"}
      className="grid h-9 w-9 place-items-center rounded-md text-muted-foreground transition hover:bg-muted hover:text-foreground"
      onClick={() => {
        const next = !dark;
        setDark(next);
        document.documentElement.classList.toggle("dark", next);
        const v = next ? "koyu" : "acik";
        try { localStorage.setItem("tema", v); } catch {}
        try { document.cookie = `tema=${v}; path=/; max-age=31536000; samesite=lax`; } catch {}
      }}
    >
      {dark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
    </button>
  );
}

/** İlk boyamadan önce temayı uygular (FOUC önleme). */
export const THEME_SCRIPT = `try{var t=null;try{t=localStorage.getItem("tema")}catch(e){}if(!t){var m=document.cookie.match(/(?:^|; )tema=(koyu|acik)/);if(m)t=m[1]}if(t==="koyu"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;
