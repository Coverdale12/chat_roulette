import { useEffect } from 'react';
import { FontContext } from './font-context';
import { fontsList } from 'features/font-switcher';
import { useLocalStorage } from 'shared/hooks';

const FontProvider = ({ children }: { children: React.ReactNode }) => {
  const [font, setFont] = useLocalStorage<string>('font', "arial");

  const changeFont = (fontId: string) => {
    const htmlDocument = document.querySelector("html")
    if (!htmlDocument) return

    const fontFamily = fontsList.find(el => el.id === fontId)
    if (!fontFamily) return

    htmlDocument.style.fontFamily = fontFamily.value
  }


  // Синхронизация с DOM при монтировании
  useEffect(() => {
    changeFont(font)
  }, [font]);

  return (
    <FontContext.Provider value={{ font, setFont }}>
      {children}
    </FontContext.Provider>
  );
};

export default FontProvider