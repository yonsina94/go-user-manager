import { createContext, useContext } from "react";

/* Hallmark · context: theme · mode: system | auto-schedule | light | dark */

export type ThemeMode = "auto-schedule" | "system" | "light" | "dark";

interface ThemeContextType {
    mode: ThemeMode;
    effectiveTheme: "light" | "dark";
    setMode: (mode: ThemeMode) => void;
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

/** Expone la preferencia guardada (mode) y el tema aplicado (effectiveTheme). Requiere ThemeProvider. */
export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) throw new Error("useTheme debe usarse dentro de un ThemeProvider");
    return context;
};
