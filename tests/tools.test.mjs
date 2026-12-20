import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAsciiTree,
  estimateTokens,
  formatLlmPackMarkdown,
  isLikelyBinaryPath,
  isLockOrGeneratedFile
} from '../src/lib/llm-pack.ts';
import {
  analyzeReleases,
  buildReleasesCsv,
  classifyAssetFormat,
  classifyAssetPlatform,
  computeFormatBreakdown,
  computePlatformBreakdown,
  computeReleaseVelocities,
  formatLargeBytes,
  parseOwnerRepoInput,
  summarizeReleases
} from '../src/lib/releases-utils.ts';

test('llm-pack binary, lockfile, token, tree, and markdown formatting helpers', () => {
  assert.equal(isLikelyBinaryPath('assets/logo.png'), true);
  assert.equal(isLikelyBinaryPath('src/index.ts'), false);

  assert.equal(isLockOrGeneratedFile('pnpm-lock.yaml'), true);
  assert.equal(isLockOrGeneratedFile('dist/bundle.min.js'), true);
  assert.equal(isLockOrGeneratedFile('src/app.ts'), false);

  assert.ok(estimateTokens('hello world') > 0);
  assert.ok(estimateTokens('中文测试内容') > estimateTokens('abc'));

  const tree = buildAsciiTree(['src/b.ts', 'src/a.ts', 'README.md']);
  assert.match(tree, /├── src\//);
  assert.match(tree, /└── README\.md/);

  const md = formatLlmPackMarkdown(
    { owner: 'oe', repo: 'DownGit', branch: 'master', resPath: 'src' },
    [{ relativePath: 'index.ts', content: 'export const x = 1;' }],
    true
  );
  assert.match(md, /# oe\/DownGit\/src/);
  assert.match(md, /```ts\nexport const x = 1;\n```/);
});

test('parseOwnerRepoInput supports shorthand, .git, and full GitHub URLs', () => {
  assert.deepEqual(parseOwnerRepoInput('cli/cli'), { owner: 'cli', repo: 'cli' });
  assert.deepEqual(parseOwnerRepoInput('oe/DownGit.git'), { owner: 'oe', repo: 'DownGit' });
  assert.deepEqual(parseOwnerRepoInput('https://github.com/vercel/next.js/tree/canary'), {
    owner: 'vercel',
    repo: 'next.js'
  });
  assert.equal(parseOwnerRepoInput('https://gitlab.com/foo/bar'), null);
  assert.equal(parseOwnerRepoInput('invalid'), null);
});

test('summarizeReleases aggregates downloads and sets latestStableUrl only on latest non-prerelease', () => {
  const summary = summarizeReleases('cli', 'cli', [
    {
      id: 1,
      tag_name: 'v2.0.0-rc1',
      name: 'v2.0.0-rc1',
      draft: false,
      prerelease: true,
      published_at: '2026-12-10T00:00:00Z',
      created_at: '2026-12-10T00:00:00Z',
      html_url: 'https://github.com/cli/cli/releases/tag/v2.0.0-rc1',
      assets: [
        {
          id: 11,
          name: 'gh-rc.zip',
          size: 100,
          download_count: 50,
          browser_download_url: 'https://example.com/rc.zip'
        }
      ]
    },
    {
      id: 2,
      tag_name: 'v1.9.0',
      name: 'v1.9.0',
      draft: false,
      prerelease: false,
      published_at: '2026-12-01T00:00:00Z',
      created_at: '2026-12-01T00:00:00Z',
      html_url: 'https://github.com/cli/cli/releases/tag/v1.9.0',
      assets: [
        {
          id: 22,
          name: 'gh_1.9.0_macOS.zip',
          size: 200,
          download_count: 1000,
          browser_download_url: 'https://example.com/1.9.0.zip'
        }
      ]
    }
  ]);

  assert.equal(summary.totalDownloads, 1050);
  assert.equal(summary.latestStableTag, 'v1.9.0');
  assert.equal(summary.releases[0].assets[0].latestStableUrl, undefined);
  assert.equal(
    summary.releases[1].assets[0].latestStableUrl,
    'https://github.com/cli/cli/releases/latest/download/gh_1.9.0_macOS.zip'
  );
});

test('classifyAssetPlatform and computePlatformBreakdown categorize assets accurately', () => {
  assert.equal(classifyAssetPlatform('gh_2.40_macOS_arm64.zip'), 'macOS');
  assert.equal(classifyAssetPlatform('app-setup-x64.exe'), 'Windows');
  assert.equal(classifyAssetPlatform('tool-linux-amd64.tar.gz'), 'Linux');
  assert.equal(classifyAssetPlatform('app-release.apk'), 'Mobile');
  assert.equal(classifyAssetPlatform('checksums.txt'), 'Other');

  const summary = summarizeReleases('cli', 'cli', [
    {
      id: 1,
      tag_name: 'v1.0.0',
      name: 'v1.0.0',
      draft: false,
      prerelease: false,
      published_at: '2026-12-01T00:00:00Z',
      created_at: '2026-12-01T00:00:00Z',
      html_url: 'https://github.com/cli/cli/releases/tag/v1.0.0',
      assets: [
        { id: 1, name: 'app-darwin-arm64.tar.gz', size: 100, download_count: 300, browser_download_url: '#' },
        { id: 2, name: 'app-windows-amd64.zip', size: 100, download_count: 500, browser_download_url: '#' },
        { id: 3, name: 'app-linux-amd64.tar.gz', size: 100, download_count: 200, browser_download_url: '#' }
      ]
    }
  ]);

  const breakdown = computePlatformBreakdown(summary.releases);
  assert.equal(breakdown[0].platform, 'Windows');
  assert.equal(breakdown[0].pct, 50);
  assert.equal(breakdown[1].platform, 'macOS');
  assert.equal(breakdown[1].pct, 30);
  assert.equal(breakdown[2].platform, 'Linux');
  assert.equal(breakdown[2].pct, 20);
});

test('analyzeReleases detects dip anomaly, trend, peak release, dominant platform, arch split, and cadence', () => {
  const mkRelease = (id, tag, day, armCount, x64Count) => ({
    id,
    tag_name: tag,
    name: tag,
    draft: false,
    prerelease: false,
    published_at: `${day}T00:00:00Z`,
    created_at: `${day}T00:00:00Z`,
    html_url: `https://github.com/org/app/releases/tag/${tag}`,
    assets: [
      { id: id * 10 + 1, name: 'app-darwin-arm64.tar.gz', size: 100, download_count: armCount, browser_download_url: '#' },
      { id: id * 10 + 2, name: 'app-darwin-x64.tar.gz', size: 100, download_count: x64Count, browser_download_url: '#' }
    ]
  });

  // Newest first, as GitHub API returns
  const summary = summarizeReleases('org', 'app', [
    mkRelease(4, 'v1.3.0', '2026-12-10', 2000, 1000),
    mkRelease(3, 'v1.2.0', '2026-11-25', 1500, 1000),
    mkRelease(2, 'v1.1.0', '2026-11-01', 120, 80), // 24 days live, only 200 downloads vs 2000 and 2500
    mkRelease(1, 'v1.0.0', '2026-10-15', 1200, 800)
  ]);

  const nowMs = Date.parse('2026-12-20T00:00:00Z');
  const insights = analyzeReleases(summary, nowMs);
  const kinds = insights.map((i) => i.kind);

  assert.ok(kinds.includes('dip_anomaly'));
  const dip = insights.find((i) => i.kind === 'dip_anomaly');
  assert.equal(dip?.tagName, 'v1.1.0');
  assert.equal(dip?.params.days, 24);

  assert.ok(kinds.includes('trend'));
  assert.ok(kinds.includes('peak_release'));
  assert.ok(kinds.includes('dominant_platform'));
  assert.ok(kinds.includes('arch_split'));
});

test('bandwidth, velocity, format breakdown, size trend, and CSV export work accurately', () => {
  assert.equal(formatLargeBytes(1024 ** 4 * 2.5), '2.5 TB');
  assert.equal(classifyAssetFormat('app.dmg'), 'Installer');
  assert.equal(classifyAssetFormat('app.deb'), 'LinuxPkg');
  assert.equal(classifyAssetFormat('app.tar.gz'), 'Archive');
  assert.equal(classifyAssetFormat('app.apk'), 'MobilePkg');

  const summary = summarizeReleases('org', 'app', [
    {
      id: 3,
      tag_name: 'v1.2.0',
      name: 'v1.2.0',
      draft: false,
      prerelease: false,
      published_at: '2026-12-10T00:00:00Z',
      created_at: '2026-12-10T00:00:00Z',
      html_url: 'https://github.com/org/app/releases/tag/v1.2.0',
      assets: [
        { id: 31, name: 'app.dmg', size: 2_000_000, download_count: 100, browser_download_url: 'https://dl/app.dmg' }
      ]
    },
    {
      id: 2,
      tag_name: 'v1.1.0',
      name: 'v1.1.0',
      draft: false,
      prerelease: false,
      published_at: '2026-12-05T00:00:00Z',
      created_at: '2026-12-05T00:00:00Z',
      html_url: 'https://github.com/org/app/releases/tag/v1.1.0',
      assets: [
        { id: 21, name: 'app.tar.gz', size: 1_500_000, download_count: 50, browser_download_url: 'https://dl/app.tar.gz' }
      ]
    },
    {
      id: 1,
      tag_name: 'v1.0.0',
      name: 'v1.0.0',
      draft: false,
      prerelease: false,
      published_at: '2026-11-25T00:00:00Z',
      created_at: '2026-11-25T00:00:00Z',
      html_url: 'https://github.com/org/app/releases/tag/v1.0.0',
      assets: [
        { id: 11, name: 'app.dmg', size: 1_000_000, download_count: 200, browser_download_url: 'https://dl/old.dmg' }
      ]
    }
  ]);

  assert.equal(summary.totalBandwidthBytes, 2_000_000 * 100 + 1_500_000 * 50 + 1_000_000 * 200);

  const nowMs = Date.parse('2026-12-20T00:00:00Z');
  const velocities = computeReleaseVelocities(summary.releases, nowMs);
  assert.equal(velocities.get(3)?.activeDays, 10);
  assert.equal(velocities.get(3)?.perDay, 10);
  assert.equal(velocities.get(2)?.activeDays, 5);
  assert.equal(velocities.get(2)?.perDay, 10);

  const formats = computeFormatBreakdown(summary.releases);
  assert.equal(formats[0].format, 'Installer');
  assert.equal(formats[0].downloads, 300);

  const insights = analyzeReleases(summary, nowMs);
  assert.ok(insights.some((i) => i.kind === 'size_trend'));

  const csv = buildReleasesCsv(summary);
  assert.match(csv, /^release_tag,published_at,is_prerelease,asset_name,platform,format,size_bytes,downloads,bandwidth_bytes,download_url/);
  assert.match(csv, /v1\.2\.0,2026-12-10,false,app\.dmg,macOS,Installer,2000000,100,200000000,https:\/\/dl\/app\.dmg/);
});
