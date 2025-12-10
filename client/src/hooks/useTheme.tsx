import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  colors: {
    text: string;
    textSecondary: string;
    primary: string;
    secondary: string;
    success: string;
    warning: string;
    error: string;
    backgroundRoot: string;
    backgroundDefault: string;
    backgroundSecondary: string;
    backgroundTertiary: string;
    border: string;
    inputBackground: string;
  };
}

const lightColors = {
  text: '#212529',
  textSecondary: '#6C757D',
  primary: '#0066CC',
  secondary: '#00A896',
  success: '#28A745',
  warning: '#FFC107',
  error: '#DC3545',
  backgroundRoot: '#FFFFFF',
  backgroundDefault: '#F5F5F5',
  backgroundSecondary: '#E6E6E6',
  backgroundTertiary: '#D9D9D9',
  border: '#E0E0E0',
  inputBackground: '#FFFFFF',
};

const darkColors = {
  text: '#FFFFFF',
  textSecondary: '#AAAAAA',
  primary: '#3399FF',
  secondary: '#00D4AA',
  success: '#34C759',
  warning: '#FFD60A',
  error: '#FF453A',
  backgroundRoot: '#1A1A1A',
  backgroundDefault: '#2A2A2A',
  backgroundSecondary: '#353739',
  backgroundTertiary: '#404244',
  border: '#404244',
  inputBackground: '#2A2A2A',
};

const ThemeContext = createContext<ThemeContextType | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const colors = theme === 'light' ? lightColors : darkColors;

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, colors }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
