import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { DEV_DOMAIN, DOMAIN, NO_CACHE, IMMUTABLE, ONE_DAY, cacheControlFor, domainFor } from './hosting';

describe('hosting', () => {
  // @spec OFF-006
  it('never caches the service worker, manifest, index.html or robots.txt', () => {
    for (const file of ['sw.js', 'manifest.webmanifest', 'index.html', 'registerSW.js', 'robots.txt']) {
      expect(cacheControlFor(file)).toBe(NO_CACHE);
    }
    expect(NO_CACHE).toMatch(/no-cache/);
  });

  // @spec OFF-006
  it('caches hashed build assets, including the Workbox runtime, for a year', () => {
    expect(cacheControlFor('assets/index-qDZeF62M.js')).toBe(IMMUTABLE);
    expect(cacheControlFor('workbox-2fbc6a65.js')).toBe(IMMUTABLE);
    expect(IMMUTABLE).toMatch(/max-age=31536000/);
    expect(IMMUTABLE).toMatch(/immutable/);
  });

  // @spec OFF-006
  it('publishes every build file, with no-cache for files no specific rule names', () => {
    expect(cacheControlFor('fonts/mando-af-regular.woff2')).toBe(ONE_DAY);
    expect(cacheControlFor('icons/icon-192.png')).toBe(ONE_DAY);
    for (const file of ['some-new-file.txt', 'nested/dir/file.json', 'workbox-2fbc6a65.js.map']) {
      expect(cacheControlFor(file)).toBe(NO_CACHE);
    }
  });

  // @spec OFF-006
  it('attaches the production domain to production and the dev domain to dev only', () => {
    expect(domainFor('production')).toBe('learn-mandalorian.andreizimin.com');
    expect(DEV_DOMAIN).toBe('learn-mandalorian-dev.andreizimin.com');
    expect(domainFor('dev')).toBe(DEV_DOMAIN);
    for (const stage of ['pr-12', 'andreizimin', 'staging']) expect(domainFor(stage)).toBeUndefined();
  });
});

type Config = { app(input: { stage: string }): { removal: string }; run(): Promise<{ url: string }> };

/** sst.config.ts as SST reads it, with stand-ins for the globals SST provides. */
async function sstConfig(stage: string) {
  const sites: { domain?: { name: string }; environment: Record<string, string> }[] = [];
  class StaticSite {
    url = `https://${stage}.example.net`;
    constructor(_name: string, args: (typeof sites)[number]) {
      sites.push(args);
    }
  }
  vi.stubGlobal('$config', (c: Config) => c);
  vi.stubGlobal('$app', { stage });
  vi.stubGlobal('sst', { aws: { StaticSite } });
  const path = resolve('sst.config.ts');
  const config = ((await import(/* @vite-ignore */ path)) as { default: Config }).default;
  return { app: config.app({ stage }), outputs: await config.run(), sites };
}

describe('the stages', () => {
  afterEach(() => vi.unstubAllGlobals());

  // @spec OFF-014
  it.each([
    ['production', 'retain', { name: DOMAIN }],
    ['dev', 'remove', { name: DEV_DOMAIN }],
    ['zzf-203', 'remove', undefined],
  ])('%s gives its address, and on removal is set to %s', async (stage, removal, domain) => {
    const { app, outputs, sites } = await sstConfig(stage);
    expect(app.removal).toBe(removal);
    expect(outputs.url).toBe(`https://${stage}.example.net`);
    expect(sites).toHaveLength(1);
    expect(sites[0].domain).toEqual(domain);
    expect(sites[0].environment).toEqual({ VITE_STAGE: stage });
  });

  /** Runs one of the workflow's own shell rules on a branch's name and returns the stage it writes. */
  function stageBy(rule: RegExp, branch: string): string | undefined {
    const workflow = readFileSync('.github/workflows/ci.yml', 'utf8');
    const script = rule.exec(workflow)?.[0];
    if (!script) throw new Error(`the workflow holds no ${rule}`);
    // The pattern stands once, at the top of the workflow, and GitHub hands it to both rules.
    const ticketBranch = /^  TICKET_BRANCH: '([^']+)'$/m.exec(workflow)?.[1];
    if (!ticketBranch) throw new Error('the workflow does not say which branches belong to a ticket');
    if (!script.includes('"$BRANCH" =~ $TICKET_BRANCH ]]')) throw new Error(`${rule} does not use the shared pattern`);
    const output = join(mkdtempSync(join(tmpdir(), 'stage-')), 'output');
    writeFileSync(output, '');
    execFileSync('bash', ['-c', script], { env: { ...process.env, BRANCH: branch, TICKET_BRANCH: ticketBranch, GITHUB_OUTPUT: output } });
    return /^stage=(.*)$/m.exec(readFileSync(output, 'utf8'))?.[1];
  }
  const deployed = (branch: string) => stageBy(/if \[ "\$BRANCH" = main \][\s\S]*?GITHUB_OUTPUT"/, branch);
  const removed = (branch: string) => stageBy(/if \[\[ "\$BRANCH" =~ [^\n]*GITHUB_OUTPUT"; fi/, branch);

  // @spec OFF-011, OFF-015
  it('a deleted branch removes the stage it was deployed to, and never production or dev', () => {
    for (const [branch, stage] of [['zzf-120-follow-the-contract', 'zzf-120'], ['zzf-120', 'zzf-120'], ['co-021-factory-contract', 'co-021']]) {
      expect(deployed(branch), branch).toBe(stage);
      expect(removed(branch), branch).toBe(stage);
    }
    for (const branch of ['dev', 'production', 'production-2x', 'dev-', 'tidy-up', 'zzf-', 'zzf-12a', 'feature/zzf-120-x', '120-zzf']) {
      expect(deployed(branch), branch).toBe('dev');
      expect(removed(branch), branch).toBeUndefined();
    }
    expect(deployed('main')).toBe('production');
    expect(removed('main')).toBeUndefined();
  });
});
