/**
 * The deploy stage baked into each build (VITE_STAGE, set by sst.config.ts):
 * "production", "dev", a ticket's identifier such as "zzf-203", or "local" for builds outside SST.
 * Pure functions, so vite.config.ts can use them at build time too.
 */

export function stageFrom(value: string | undefined): string {
  return value && value.trim() ? value.trim() : 'local';
}

/** The stage this build was made for. */
export function currentStage(): string {
  return stageFrom(import.meta.env?.VITE_STAGE as string | undefined);
}

export const isProductionStage = (stage: string) => stage === 'production';

/** The stage's name as people see it, or null on the live app: the marker before the passage title, and the start of every name. */
export function stageMarker(stage: string): string | null {
  return isProductionStage(stage) ? null : stage.toUpperCase();
}

/** The app's names on a stage. The stage comes first, because a Home Screen cuts a long name off at its end. */
export function appNames(stage: string): { name: string; shortName: string } {
  const marker = stageMarker(stage);
  const named = (name: string) => (marker ? `${marker} ${name}` : name);
  return { name: named('Learn Mandalorian'), shortName: named('Mando') };
}

// @spec OFF-007
export function robotsTxt(stage: string): string {
  return isProductionStage(stage) ? 'User-agent: *\nAllow: /\n' : 'User-agent: *\nDisallow: /\n';
}

/** Puts the stage's name in the page's title and Home Screen name and, outside production, adds the noindex tag. */
// @spec OFF-007, OFF-008
export function transformIndexHtml(html: string, stage: string): string {
  const { name, shortName } = appNames(stage);
  const out = html
    .replace(/<title>[^<]*<\/title>/, `<title>${name}</title>`)
    .replace(/(<meta name="apple-mobile-web-app-title" content=")[^"]*/, `$1${shortName}`);
  if (isProductionStage(stage)) return out;
  return out.replace('</head>', '  <meta name="robots" content="noindex, nofollow" />\n  </head>');
}
