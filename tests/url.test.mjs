import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGitHubLinkOutputs,
  buildShareableLink,
  encodePathSegments,
  getRepoArchiveUrl,
  isValidGitHubUrl,
  parseGitHubUrl,
  parseLegacyRouteParams
} from '../src/lib/url.ts';

test('parseGitHubUrl handles repo root, tree, blob, .git, and trailing slash', () => {
  const root = parseGitHubUrl('https://github.com/facebook/react/');
  assert.equal(root?.owner, 'facebook');
  assert.equal(root?.repo, 'react');
  assert.equal(root?.urlType, '');
  assert.equal(root?.decodedResPath, '');

  const dotGit = parseGitHubUrl('https://www.github.com/facebook/react.git');
  assert.equal(dotGit?.repo, 'react');

  const dir = parseGitHubUrl('https://github.com/vercel/next.js/tree/canary/packages/next');
  assert.equal(dir?.urlType, 'tree');
  assert.equal(dir?.branch, 'canary');
  assert.equal(dir?.decodedResPath, 'packages/next');
  assert.equal(dir?.rootName, 'next');

  const file = parseGitHubUrl('https://github.com/oe/DownGit/blob/master/src/my%20file.ts');
  assert.equal(file?.urlType, 'blob');
  assert.equal(file?.branch, 'master');
  assert.equal(file?.decodedResPath, 'src/my file.ts');
  assert.equal(file?.rootName, 'my file.ts');
});

test('parseGitHubUrl rejects invalid or non-GitHub URLs', () => {
  assert.equal(parseGitHubUrl(''), null);
  assert.equal(parseGitHubUrl('not a url'), null);
  assert.equal(parseGitHubUrl('https://gitlab.com/foo/bar'), null);
  assert.equal(parseGitHubUrl('https://github.com/only-owner'), null);
  assert.equal(isValidGitHubUrl('https://github.com/oe/DownGit'), true);
  assert.equal(isValidGitHubUrl('https://example.com/oe/DownGit'), false);
});

test('parseLegacyRouteParams supports #/home?url=... and ?url=... parameters', () => {
  const hash = parseLegacyRouteParams(
    '#/home?url=https%3A%2F%2Fgithub.com%2Foe%2FDownGit%2Ftree%2Fmaster%2Fsrc&fileName=custom&rootDirectory=false',
    ''
  );
  assert.equal(hash.url, 'https://github.com/oe/DownGit/tree/master/src');
  assert.equal(hash.fileName, 'custom');
  assert.equal(hash.rootDirectory, 'false');

  const search = parseLegacyRouteParams(
    '',
    '?url=https%3A%2F%2Fgithub.com%2Foe%2FDownGit&rootDirectory=my-dir'
  );
  assert.equal(search.url, 'https://github.com/oe/DownGit');
  assert.equal(search.rootDirectory, 'my-dir');
});

test('buildShareableLink formats default, none, custom rootDirectory and fileName', () => {
  const baseUrl = 'https://github.com/oe/DownGit/tree/master/src';
  assert.equal(
    buildShareableLink(baseUrl, { fileName: '', rootDirectoryMode: 'default', customRootDirectory: '' }),
    'https://downgit.evecalm.com/#/home?url=https%3A%2F%2Fgithub.com%2Foe%2FDownGit%2Ftree%2Fmaster%2Fsrc'
  );
  assert.equal(
    buildShareableLink(baseUrl, { fileName: 'my-src', rootDirectoryMode: 'none', customRootDirectory: '' }),
    'https://downgit.evecalm.com/#/home?url=https%3A%2F%2Fgithub.com%2Foe%2FDownGit%2Ftree%2Fmaster%2Fsrc&fileName=my-src&rootDirectory=false'
  );
  assert.equal(
    buildShareableLink(baseUrl, { fileName: '', rootDirectoryMode: 'custom', customRootDirectory: 'out dir' }),
    'https://downgit.evecalm.com/#/home?url=https%3A%2F%2Fgithub.com%2Foe%2FDownGit%2Ftree%2Fmaster%2Fsrc&rootDirectory=out%20dir'
  );
});

test('encodePathSegments and getRepoArchiveUrl preserve slashes in branch names', () => {
  assert.equal(encodePathSegments('feature/my branch/v1'), 'feature/my%20branch/v1');
  assert.equal(
    getRepoArchiveUrl('oe', 'DownGit', 'feature/new-ui'),
    'https://github.com/oe/DownGit/archive/feature/new-ui.zip'
  );
  assert.equal(
    getRepoArchiveUrl('oe', 'DownGit'),
    'https://github.com/oe/DownGit/archive/HEAD.zip'
  );
});

test('buildGitHubLinkOutputs converts blob, tree, repo root, and slash-branch URLs', () => {
  assert.equal(buildGitHubLinkOutputs('https://example.com/foo/bar'), null);

  const blob = buildGitHubLinkOutputs(
    'https://github.com/lodash/lodash/blob/main/lodash.js',
    'https://downgit.evecalm.com/',
    '/zh/'
  );
  assert.equal(blob?.urlType, 'blob');
  assert.equal(
    blob?.downgitUrl,
    'https://downgit.evecalm.com/zh/#/home?url=https%3A%2F%2Fgithub.com%2Flodash%2Flodash%2Fblob%2Fmain%2Flodash.js'
  );
  assert.equal(blob?.rawUrl, 'https://raw.githubusercontent.com/lodash/lodash/main/lodash.js');
  assert.equal(blob?.jsdelivrUrl, 'https://cdn.jsdelivr.net/gh/lodash/lodash@main/lodash.js');
  assert.equal(blob?.cdnMirrors?.length, 6);
  assert.equal(
    blob?.cdnMirrors?.find((m) => m.id === 'jsdelivr-fastly')?.url,
    'https://fastly.jsdelivr.net/gh/lodash/lodash@main/lodash.js'
  );
  assert.equal(
    blob?.cdnMirrors?.find((m) => m.id === 'jsdelivr-gcore')?.url,
    'https://gcore.jsdelivr.net/gh/lodash/lodash@main/lodash.js'
  );
  assert.equal(
    blob?.cdnMirrors?.find((m) => m.id === 'jsdmirror')?.url,
    'https://cdn.jsdmirror.com/gh/lodash/lodash@main/lodash.js'
  );
  assert.equal(
    blob?.cdnMirrors?.find((m) => m.id === 'jsd-onmicrosoft')?.url,
    'https://jsd.onmicrosoft.cn/gh/lodash/lodash@main/lodash.js'
  );
  assert.equal(
    blob?.curlCmd,
    'curl -fsSLO "https://raw.githubusercontent.com/lodash/lodash/main/lodash.js"'
  );
  assert.equal(blob?.archiveUrl, 'https://github.com/lodash/lodash/archive/main.zip');
  assert.equal(blob?.degitCmd, 'npx degit lodash/lodash/lodash.js#main');

  const tree = buildGitHubLinkOutputs('https://github.com/vercel/next.js/tree/canary/examples/hello-world');
  assert.equal(tree?.urlType, 'tree');
  assert.equal(tree?.curlCmd, undefined);
  assert.equal(tree?.cdnMirrors?.length, 6);
  assert.equal(
    tree?.sparseCheckoutCmd,
    'git clone --depth 1 --filter=blob:none --sparse --branch canary https://github.com/vercel/next.js.git && cd next.js && git sparse-checkout set "examples/hello-world"'
  );
  assert.equal(tree?.degitCmd, 'npx degit vercel/next.js/examples/hello-world#canary');

  const root = buildGitHubLinkOutputs('https://github.com/oe/DownGit');
  assert.equal(root?.rawUrl, undefined);
  assert.equal(root?.jsdelivrUrl, undefined);
  assert.equal(root?.cdnMirrors, undefined);
  assert.equal(root?.gitCloneCmd, 'git clone --depth 1 https://github.com/oe/DownGit.git');
  assert.equal(root?.sparseCheckoutCmd, undefined);
  assert.equal(root?.archiveUrl, 'https://github.com/oe/DownGit/archive/HEAD.zip');
});
