import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { appName, gitConfig, worldRoute } from './shared';
import { localizePath, type Locale } from './locales';

export function baseOptions(locale: Locale): BaseLayoutProps {
  return {
    nav: {
      url: localizePath('/', locale),
      title: (
        <span className="flex items-center gap-2 font-semibold">
          <span aria-hidden>🏝️</span>
          {appName}
        </span>
      ),
    },
    links: [{ text: locale === 'en' ? '3D Island' : locale === 'ja' ? '3D の島' : '3D 荒岛', url: localizePath(worldRoute, locale), active: 'none' }],
    githubUrl: `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
  };
}
