"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Lang } from "@/lib/types";

type LangContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
};

const STORAGE_KEY = "lang";

const LangContext = createContext<LangContextValue | null>(null);

function parseLang(value: string | null): Lang | null {
  if (value === "th" || value === "en") {
    return value;
  }
  return null;
}

function detectClientLang(): Lang {
  const fromUrl = parseLang(
    new URLSearchParams(window.location.search).get("lang"),
  );
  if (fromUrl !== null) {
    return fromUrl;
  }

  try {
    const fromStorage = parseLang(window.localStorage.getItem(STORAGE_KEY));
    if (fromStorage !== null) {
      return fromStorage;
    }
  } catch {
    // Ignore storage access errors (e.g. private browsing restrictions).
  }

  const locale = window.navigator.language;
  if (locale) {
    return locale.toLowerCase().startsWith("th") ? "th" : "en";
  }

  return "th";
}

export function LangProvider({
  initialLang = "th",
  children,
}: {
  initialLang?: Lang;
  children: ReactNode;
}) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  useEffect(() => {
    const detected = detectClientLang();
    if (detected !== initialLang) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sync client-only URL/localStorage/navigator language after mount to avoid hydration mismatch
      setLangState(detected);
    }
  }, [initialLang]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage access errors.
    }
  }, []);

  return (
    <LangContext.Provider value={{ lang, setLang }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang(): LangContextValue {
  const ctx = useContext(LangContext);
  if (ctx === null) {
    throw new Error("useLang must be used within a LangProvider");
  }
  return ctx;
}
