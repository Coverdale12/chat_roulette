import { useEffect } from 'react';
import { ThemeContext } from './ThemeContext';
import { themeList } from 'features/themeSwitcher/model/theme';
import useLocalStorage from 'shared/hooks/useLocalStorage';

const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [theme, setTheme] = useLocalStorage<string>('theme', "light");

  const changeTheme = (themeId: string) => {
    document.documentElement.setAttribute('data-theme', themeId);
  }


  // Синхронизация с DOM при монтировании
  useEffect(() => {
    changeTheme(theme)
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeProvider