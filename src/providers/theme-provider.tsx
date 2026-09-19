import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from "react";
import { useQuery } from "@tanstack/react-query";
import { configuracoesRoutes } from "@/modules/services/api/configuracoes";

export interface Personalizacao {
  theme: "light" | "dark" | "system";
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  font_family: string;
  font_size: "small" | "medium" | "large";
  sidebar_collapsed: boolean;
  dense_mode: boolean;
  animations_enabled: boolean;
  custom_css?: string;
  logo_dark_url?: string;
  logo_light_url?: string;
  favicon_url?: string;
}

const DEFAULTS: Personalizacao = {
  theme: "system",
  primary_color: "#3b82f6",
  secondary_color: "#8b5cf6",
  accent_color: "#06b6d4",
  font_family: "Inter",
  font_size: "medium",
  sidebar_collapsed: false,
  dense_mode: false,
  animations_enabled: true,
  custom_css: "",
};

const FONT_SIZES: Record<Personalizacao["font_size"], string> = {
  small: "14px",
  medium: "16px",
  large: "18px",
};

interface ThemeContextValue {
  personalizacao: Personalizacao;
  isLoading: boolean;
  refresh: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["configuracoes", "personalizacao"],
    queryFn: () => configuracoesRoutes.getCategoria("personalizacao"),
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });

  const personalizacao: Personalizacao = useMemo(
    () => ({ ...DEFAULTS, ...(data?.data ?? {}) }),
    [data]
  );

  useEffect(() => {
    const root = document.documentElement;
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

    const isDark =
      personalizacao.theme === "dark" ||
      (personalizacao.theme === "system" && prefersDark);

    // Tema
    root.classList.toggle("dark", isDark);
    root.setAttribute("data-theme", isDark ? "dark" : "light");

    // Cores (variáveis CSS)
    root.style.setProperty("--primary", personalizacao.primary_color);
    root.style.setProperty("--secondary", personalizacao.secondary_color);
    root.style.setProperty("--accent", personalizacao.accent_color);

    // Fonte
    root.style.setProperty("--font-family", personalizacao.font_family);
    root.style.setProperty("--font-size", FONT_SIZES[personalizacao.font_size]);

    // Modo denso
    root.classList.toggle("dense", personalizacao.dense_mode);

    // Animações
    root.classList.toggle(
      "no-animations",
      !personalizacao.animations_enabled
    );

    // Favicon dinâmico
    if (personalizacao.favicon_url) {
      const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
      if (link) link.href = personalizacao.favicon_url;
    }

    // Custom CSS injetado
    const styleId = "eko-custom-css";
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    if (personalizacao.custom_css) {
      if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = styleId;
        document.head.appendChild(styleEl);
      }
      styleEl.textContent = personalizacao.custom_css;
    } else if (styleEl) {
      styleEl.remove();
    }
  }, [personalizacao]);

  // Reagir a mudança no tema do sistema (quando theme === "system")
  useEffect(() => {
    if (personalizacao.theme !== "system") return;

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = (e: MediaQueryListEvent) => {
      document.documentElement.classList.toggle("dark", e.matches);
    };

    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [personalizacao.theme]);

  const value: ThemeContextValue = {
    personalizacao,
    isLoading,
    refresh: () => refetch(),
  };

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme deve ser usado dentro de <ThemeProvider>");
  }
  return ctx;
}