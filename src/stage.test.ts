import { readFileSync } from 'node:fs';
import { isProductionStage, robotsTxt, stageFrom, stageMarker, transformIndexHtml } from './stage';

const html = `<html><head>
    <meta name="apple-mobile-web-app-title" content="Mando" />
    <title>Learn Mandalorian</title>
  </head><body></body></html>`;

describe('build stage', () => {
  // @spec OFF-007, OFF-008
  it('reads the stage baked into the build, defaulting to local', () => {
    expect(stageFrom('production')).toBe('production');
    expect(stageFrom('dev')).toBe('dev');
    expect(stageFrom(undefined)).toBe('local');
    expect(stageFrom('')).toBe('local');
    expect(isProductionStage('production')).toBe(true);
    expect(isProductionStage('dev')).toBe(false);
  });
});

describe('search engines', () => {
  // @spec OFF-007
  it('allows crawling in production and disallows it everywhere else', () => {
    expect(robotsTxt('production')).toBe('User-agent: *\nAllow: /\n');
    for (const stage of ['dev', 'local', 'andreizimin']) expect(robotsTxt(stage)).toBe('User-agent: *\nDisallow: /\n');
  });

  // @spec OFF-007
  it('adds a noindex tag to every page outside production', () => {
    expect(transformIndexHtml(html, 'production')).not.toContain('noindex');
    for (const stage of ['dev', 'local']) {
      expect(transformIndexHtml(html, stage)).toContain('<meta name="robots" content="noindex, nofollow" />');
    }
  });
});

describe('the name of a stage', () => {
  // @spec OFF-008
  it('is shown in capitals everywhere but on the live app', () => {
    expect(stageMarker('production')).toBeNull();
    expect(stageMarker('dev')).toBe('DEV');
    expect(stageMarker('zzf-203')).toBe('ZZF-203');
    expect(stageMarker('local')).toBe('LOCAL');
  });

  // @spec OFF-008
  it.each([
    ['production', 'Learn Mandalorian', 'Mando'],
    ['dev', 'DEV Learn Mandalorian', 'DEV Mando'],
    ['zzf-203', 'ZZF-203 Learn Mandalorian', 'ZZF-203 Mando'],
    ['local', 'LOCAL Learn Mandalorian', 'LOCAL Mando'],
  ])('on %s comes first in the title and in the iOS Home Screen name', (stage, title, homeScreen) => {
    const page = transformIndexHtml(readFileSync('index.html', 'utf8'), stage);
    expect(page).toContain(`<title>${title}</title>`);
    expect(page).toContain(`<meta name="apple-mobile-web-app-title" content="${homeScreen}" />`);
  });
});
