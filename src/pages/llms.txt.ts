import type { APIRoute } from 'astro';
import { getLocalePath, LOCALES, LOCALE_META } from '../i18n';
import { getGuides } from '../data/guides';

export const GET: APIRoute = ({ site }) => {
  const base = site ? site.href : 'https://downgit.evecalm.com/';
  const u = (path: string) => new URL(path, base).href;

  const localeLines = LOCALES.map((loc) => {
    const meta = LOCALE_META[loc];
    return `- ${meta.label} (${meta.hreflang}): Home ${u(getLocalePath(loc, '/'))} | Tools ${u(getLocalePath(loc, '/tools/'))} | Guides ${u(getLocalePath(loc, '/guides/'))}`;
  }).join('\n');

  const guideLines = getGuides('en')
    .map((g) => `- [${g.title}](${u(`/guides/${g.slug}/`)}): ${g.description}`)
    .join('\n');

  const body = `# DownGit

> DownGit (${u('/')}) is a free, local-first web tool for downloading any single folder, subdirectory, or individual file from a public or private GitHub repository as a ZIP archive—directly in your browser, without cloning the entire repository.

DownGit is maintained by Saiya as part of the [forthink](https://forth.ink/) independent tool studio ([all apps](https://forth.ink/apps/)).

## What DownGit Does
- Downloads any GitHub folder (\`/tree/<branch>/<path>\`), single file (\`/blob/<branch>/<path>\`), or repository root as a \`.zip\` archive.
- Uses the GitHub Git Trees API to fetch directory trees in a single API request (with automatic fallback to the Contents API for truncated trees) and downloads files concurrently in the browser.
- Offers an interactive File Tree Preview to inspect file sizes, filter paths, and select only specific files or subfolders before zipping.
- Supports private GitHub repositories and higher API rate limits (5,000 requests/hour vs. 60 requests/hour anonymous) via optional GitHub OAuth.
- Protects users opening shared links with an explicit target-repository confirmation banner and executable-file warning instead of unsolicited background downloads.
- Includes [GitHub Tools Hub](${u('/tools/')}) with 3 browser-native utilities:
  - [GitHub Link Tools](${u('/tools/links/')}): Convert any GitHub URL into a Raw URL, jsDelivr CDN link (with live browser reachability & SHA-384 SRI hash generation), Archive ZIP, \`git sparse-checkout\`, and \`npx degit\` commands.
  - [LLM Context Packer](${u('/tools/llm-pack/')}): Pack any public or private GitHub folder into a clean Markdown context with ASCII directory tree and token estimate for ChatGPT, Claude, or Cursor.
  - [Release Download Stats](${u('/tools/releases/')}): Inspect exact download counts for every GitHub Release asset and copy stable \`latest\` download links.

## Full Multilingual Coverage (All Pages Localized Across 6 Languages)
English is served at the default root (\`/\`), and every page (homepage and all 4 guides) has native developer-localized equivalents under \`/zh/\`, \`/ja/\`, \`/pt/\`, \`/es/\`, and \`/ko/\` with mutual \`hreflang\` links:
${localeLines}

## Technical Guides (Available in EN, ZH, JA, PT, ES, KO)
- [All Guides](${u('/guides/')})
${guideLines}

## Shareable Direct Download Link Format (100% Backward Compatible)
\`\`\`
${u('/')}#/home?url=<GITHUB_URL>&fileName=<ZIP_NAME>&rootDirectory=<true|false|CUSTOM_FOLDER>
\`\`\`
- \`url\`: Required. Full GitHub folder, file, or repository URL.
- \`fileName\`: Optional. Custom \`.zip\` filename without extension.
- \`rootDirectory\`: Optional. \`true\` (default, wraps contents in the target folder name), \`false\` (flattens files at ZIP root), or a custom folder name.

## Privacy & Local-First Guarantee
- Files are fetched directly from GitHub into browser memory and packaged client-side into a ZIP archive. No repository files pass through DownGit servers.
- Optional GitHub OAuth tokens are stored exclusively in the user's browser \`localStorage\` and can be cleared anytime via Sign out.

## Related Local-First Developer Tools by forthink
- [Twofold](https://diff.forth.ink/): Compare local files and folders in the browser without uploading.
- [Nomio](https://nomio.forth.ink/): Batch rename local files with rules, numbering, and scripts.
- [Wireflip](https://wireflip.forth.ink/): Chrome and Firefox extension to intercept, rewrite, and mock HTTP requests.
- [RequestOrbit](https://request.forth.ink/): Local-first HTTP request rule debugger for Chrome, Edge, and Firefox.
- [All forthink apps](https://forth.ink/apps/): Full directory of independent local-first tools.
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8'
    }
  });
};
