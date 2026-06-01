import React, { createContext, useContext, useState, useCallback } from 'react';
import pt from './pt';
import en from './en';
import es from './es';

const langs = { pt, en, es };

function detectLang() {
  const code = (navigator.language || 'en').toLowerCase().slice(0, 2);
  return langs[code] ? code : 'en';
}

const LangCtx = createContext({ lang: 'en', setLang: () => {} });

export function LangProvider({ children }) {
  const [lang, setLang] = useState(detectLang);
  return <LangCtx.Provider value={{ lang, setLang }}>{children}</LangCtx.Provider>;
}

// t('key')          → static string
// t('key', params)  → parameterised string (value is a function)
export function useT() {
  const { lang } = useContext(LangCtx);
  return useCallback(
    (key, params) => {
      const val = langs[lang]?.[key] ?? langs.en[key] ?? key;
      return typeof val === 'function' ? val(params ?? {}) : val;
    },
    [lang]
  );
}

export function useLang() {
  return useContext(LangCtx);
}
