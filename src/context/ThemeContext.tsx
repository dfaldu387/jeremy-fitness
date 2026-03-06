import React, { createContext, useContext, useEffect, useState } from 'react';
import { Appearance } from 'react-native';
import { lightTheme, darkTheme } from '../styles/themes';
import { LocalGetHelper, LocalSetHelper } from '../helper';

type ThemeType = 'light' | 'dark';

const ThemeContext = createContext({
  theme: darkTheme,
  mode: 'dark' as ThemeType,
  toggleTheme: () => {},
});

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<ThemeType>('dark');

  useEffect(() => {
    const initTheme = async () => {
      // Ensure storage is initialized before reading theme
      await LocalGetHelper.ensureInitialized();
      const stored = await LocalGetHelper.getThemeAsync();

      if (stored !== undefined) {
        setMode(stored as ThemeType);
      } else {
        const systemTheme = Appearance.getColorScheme();
        setMode(systemTheme === 'light' ? 'light' : 'dark');
      }
    };

    initTheme();

    // Listen for system theme changes
    const listener = Appearance.addChangeListener(({ colorScheme }) => {
      // Only apply system theme if no stored preference
      LocalGetHelper.getThemeAsync().then(stored => {
        if (stored === undefined) {
          setMode(colorScheme === 'light' ? 'light' : 'dark');
        }
      });
    });

    return () => {
      listener.remove();
    };
  }, []);

  const toggleTheme = () => {
    const newMode = mode === 'dark' ? 'light' : 'dark';
    setMode(newMode);
    LocalSetHelper.theme(newMode);
  };

  const theme = mode === 'dark' ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider value={{ theme, mode, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
