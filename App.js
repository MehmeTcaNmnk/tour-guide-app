import { useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LangContext, makeT } from './languages';
import MainScreen from './screens/MainScreen';

// The language is read from the phone's storage first, then the main screen starts
export default function App() {
  const [lang, setLangState] = useState(null);
  useEffect(() => {
    AsyncStorage.getItem('lang')
      .then((v) => setLangState(v === 'tr' ? 'tr' : 'en'))
      .catch(() => setLangState('en'));
  }, []);
  const value = useMemo(
    () => ({
      lang,
      t: makeT(lang),
      setLang: (l) => {
        setLangState(l);
        AsyncStorage.setItem('lang', l).catch(() => {});
      },
    }),
    [lang]
  );
  if (!lang) return null;
  return (
    <LangContext.Provider value={value}>
      <MainScreen />
    </LangContext.Provider>
  );
}
