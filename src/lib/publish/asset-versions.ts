/**
 * asset-versions.ts — keeps the ?v= cache-busting numbers on /css/main.css and
 * /js/main.js in step with the site. The site bumps them whenever the CSS/JS
 * changes; the agent used to hardcode its own copies, which went stale
 * (v=20261031 while the site was on v=20261202). Before rendering, the
 * publisher reads the numbers from the live homepage file in the site repo.
 * If that read fails, the constants in site-chrome.ts are used.
 */
import { getFile } from './github';
import { ASSET_VERSIONS, parseAssetVersions } from './site-chrome';

const REFERENCE_PAGE = 'index.html';

export async function syncAssetVersions(): Promise<{ css: string; js: string; source: 'site' | 'fallback' }> {
  try {
    const f = await getFile(REFERENCE_PAGE);
    const v = f ? parseAssetVersions(f.content) : {};
    if (v.css) ASSET_VERSIONS.css = v.css;
    if (v.js) ASSET_VERSIONS.js = v.js;
    return { ...ASSET_VERSIONS, source: v.css && v.js ? 'site' : 'fallback' };
  } catch (e) {
    console.warn('[asset-versions] could not read site versions, using fallback:', e instanceof Error ? e.message : String(e));
    return { ...ASSET_VERSIONS, source: 'fallback' };
  }
}
