// Cloudflare Pages reads redirects and headers from two files in the output folder, _redirects and
// _headers, instead of vercel.json. This turns the rules in vercel.json into those two files, so
// vercel.json stays the one list to edit (tools/make_redirects.py writes the old blog rules there too).
//
// Cloudflare's files cannot test the host name, so a Vercel rule that applies only off the real domain
// ("missing" host) is settled here at build time from SITE_URL, the address this build is made for:
//   - a redirect is written only while the site is NOT on that domain (on the real domain Vercel skips
//     it too: the old blog forwards would point back at the same address);
//   - a header is written for every address while the site is not on that domain, and afterwards only
//     for Cloudflare's test addresses, *.pages.dev and *.workers.dev (so the test copies keep their noindex
//     and the real site does not).

const CF_LIMIT_STATIC = 2000;    // Cloudflare Pages: at most 2,000 static and 100 dynamic redirects
const CF_LIMIT_DYNAMIC = 100;
// Cloudflare's own test addresses: Pages (pages.dev) and Workers (<worker>.<account>.workers.dev).
const PAGES_DEV = ['https://:project.pages.dev/*', 'https://:version.:project.pages.dev/*', 'https://:worker.:account.workers.dev/*'];

// "/(.*)" -> "/*", "/assets/fonts/(.*)" -> "/assets/fonts/*", plain paths stay as they are.
function toPattern(source, where) {
  const pattern = source.replace(/\/\(\.\*\)$/, '/*');
  if (/[()?+\\[\]{}|^$]/.test(pattern) || /:[a-z]/i.test(pattern)) {
    throw new Error(`${where}: "${source}" has a pattern this build cannot turn into a Cloudflare rule; write the rule by hand in scripts/cloudflare.mjs`);
  }
  return pattern;
}

// True when the rule is limited to hosts other than the one this build is for.
function skippedOnHost(rule, host, where) {
  for (const condition of rule.has || []) {
    throw new Error(`${where}: "has" conditions (${condition.type}) are not supported by Cloudflare's _redirects/_headers`);
  }
  for (const condition of rule.missing || []) {
    if (condition.type !== 'host') throw new Error(`${where}: a "missing" ${condition.type} condition is not supported by Cloudflare's files`);
    if (new RegExp(`^(?:${condition.value})$`).test(host)) return true;
  }
  return false;
}

export function cloudflareFiles(vercel, siteUrl) {
  const host = new URL(siteUrl).host;
  const warnings = [];

  const redirectLines = [];
  let skipped = 0;
  for (const rule of vercel.redirects || []) {
    const where = `vercel.json redirect ${rule.source}`;
    if (skippedOnHost(rule, host, where)) { skipped += 1; continue; }
    const status = rule.statusCode || (rule.permanent === false ? 307 : 308);
    const source = toPattern(rule.source, where);
    redirectLines.push(`${source} ${rule.destination} ${status}`);
    // Vercel first drops a trailing slash (trailingSlash: false) and then applies the rule; Cloudflare
    // matches the address exactly, so "/projects/" needs its own line.
    if (!/[/*]$/.test(source)) redirectLines.push(`${source}/ ${rule.destination} ${status}`);
  }
  const dynamic = redirectLines.filter((line) => line.split(' ')[0].includes('*')).length;
  if (redirectLines.length - dynamic > CF_LIMIT_STATIC || dynamic > CF_LIMIT_DYNAMIC) {
    throw new Error(`Cloudflare Pages allows ${CF_LIMIT_STATIC} static and ${CF_LIMIT_DYNAMIC} dynamic redirects; vercel.json has ${redirectLines.length - dynamic} and ${dynamic}`);
  }
  if (skipped) warnings.push(`cloudflare: ${skipped} redirect${skipped === 1 ? '' : 's'} left out of _redirects because they apply only off ${host}`);

  // One block per pattern: when a pattern appears twice, Cloudflare keeps only the last block.
  const headerBlocks = new Map();
  for (const rule of vercel.headers || []) {
    const where = `vercel.json headers ${rule.source}`;
    const pattern = toPattern(rule.source, where);
    const lines = rule.headers.map((h) => `  ${h.key}: ${h.value}`);
    const patterns = !rule.missing ? [pattern]
      : skippedOnHost(rule, host, where) ? PAGES_DEV.map((p) => p.replace(/\/\*$/, pattern))
      : [pattern];
    for (const p of patterns) headerBlocks.set(p, [...(headerBlocks.get(p) || []), ...lines]);
  }

  const head = '# Written by scripts/build.mjs from vercel.json. Edit vercel.json, not this file.\n';
  return {
    redirects: `${head}${redirectLines.join('\n')}\n`,
    headers: `${head}${[...headerBlocks].map(([p, lines]) => `${p}\n${lines.join('\n')}`).join('\n\n')}\n`,
    warnings,
  };
}
