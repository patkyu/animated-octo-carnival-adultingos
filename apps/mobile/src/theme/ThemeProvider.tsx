import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { useAppStore } from '@/state/appStore';
import { useIsPlus } from '@/features/plus';
import { ACCENTS, darkColors, lightColors, radius, space, type as typeScale, type ColorTokens } from './tokens';

export interface Theme {
  dark: boolean;
  c: ColorTokens;
  space: typeof space;
  radius: typeof radius;
  type: typeof typeScale;
}

const ThemeContext = createContext<Theme>({ dark: false, c: lightColors, space, radius, type: typeScale });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const pref = useAppStore((s) => s.prefs.theme);
  const dark = pref === 'dark' || (pref === 'system' && system === 'dark');
  const accentPref = useAppStore((s) => s.prefs.accent);
  const isPlus = useIsPlus();
  // Plus accents apply only while Plus is active; otherwise the brand teal.
  const accent = isPlus ? ACCENTS.find((a) => a.id === accentPref) : undefined;
  const value = useMemo<Theme>(() => {
    const base = dark ? darkColors : lightColors;
    const over = dark ? accent?.dark : accent?.light;
    return { dark, c: over ? { ...base, ...over } : base, space, radius, type: typeScale };
  }, [dark, accent]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
