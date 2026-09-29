'use client';

import { usePathname, useRouter } from 'next/navigation';
import { isLocale, localeNames, locales, type Locale } from '@/lib/locales';

export function LanguageSwitcher({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div className="fixed bottom-3 left-3 z-[100] rounded-full border border-fd-border bg-fd-background/95 px-2.5 py-1.5 text-xs shadow-sm backdrop-blur">
      <label className="sr-only" htmlFor="site-language">Language / 语言 / 言語</label>
      <select
        id="site-language"
        aria-label="Language / 语言 / 言語"
        className="max-w-24 cursor-pointer bg-transparent text-fd-foreground outline-none"
        value={locale}
        onChange={(event) => {
          const next = event.target.value;
          if (!isLocale(next)) return;
          const suffix = `/${pathname.split('/').slice(2).join('/')}`;
          router.push(`/${next}${suffix}`);
        }}
      >
        {locales.map((lang) => (
          <option key={lang} value={lang}>{localeNames[lang]}</option>
        ))}
      </select>
    </div>
  );
}
