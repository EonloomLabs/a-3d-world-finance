import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { appName, gitConfig, worldRoute } from './shared';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <span className="flex items-center gap-2 font-semibold">
          <span aria-hidden>🏝️</span>
          {appName}
        </span>
      ),
    },
    links: [{ text: '3D 荒岛', url: worldRoute, active: 'none' }],
    githubUrl: `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
  };
}
