import React from 'react';
import ReactCountryFlag from 'react-country-flag';
import { useLang } from '../i18n/index.jsx';

const LANGS = [
  { code: 'pt', country: 'BR', label: 'Português' },
  { code: 'en', country: 'GB', label: 'English' },
  { code: 'es', country: 'ES', label: 'Español' },
];

export default function LanguageSwitcher() {
  const { lang, setLang } = useLang();
  return (
    <div className="flex items-center gap-1.5" role="group" aria-label="Language">
      {LANGS.map(({ code, country, label }) => (
        <button
          key={code}
          onClick={() => setLang(code)}
          title={label}
          aria-pressed={lang === code}
          className={`rounded-md overflow-hidden transition-all border ${
            lang === code
              ? 'opacity-100 scale-110 border-white/30'
              : 'opacity-35 hover:opacity-65 border-transparent hover:border-white/15'
          }`}
          style={{ lineHeight: 0 }}
        >
          <ReactCountryFlag
            countryCode={country}
            svg
            style={{ width: '1.6em', height: '1.2em', display: 'block' }}
            title={label}
          />
        </button>
      ))}
    </div>
  );
}
