<h1><img src="./public/res/images/downgit.png" width="22" height="22" alt="DownGit" /> DownGit</h1>

**Download any GitHub folder, subfolder, or single file as a ZIP archive—directly in your browser.**

- **Live site**: [https://downgit.evecalm.com/](https://downgit.evecalm.com/)
- **Studio**: Part of [forthink](https://forth.ink/apps/) (local-first web tools & browser extensions)

## Highlights

- **1-call Git Trees API**: Fetches entire subdirectories in a single GitHub API request (with automatic fallback to recursive `/contents/` for truncated trees).
- **Interactive File Tree Preview**: Inspect file sizes, filter paths, and select only the files or subfolders you need before zipping.
- **Public & Private Repos**: Optional GitHub OAuth raises your rate limit from 60 to 5,000 req/hr and supports private repositories via the GitHub Git Blobs API—token stays strictly in your browser `localStorage`.
- **Fast Client-Side ZIP**: Concurrent file fetching (6 parallel workers), live byte progress, cancellation (`AbortController`), and `fflate` compression.
- **100% Backward-Compatible Shareable Links**: All legacy `#/home?url=...&fileName=...&rootDirectory=...` links continue to work unchanged.

## Shareable Link Parameters

Use the `#/home` hash route with query parameters:

- `url`: Required. GitHub folder, file, or repository URL.
- `fileName`: Optional. Custom `.zip` filename (without `.zip`).
- `rootDirectory`: Optional. `true` (default, keeps folder wrapper), `false` (flattens files at ZIP root), or a custom folder name.

## Local Development

Built with **Astro + React + TypeScript + Tailwind CSS v4 + fflate**.

```bash
pnpm install
pnpm dev       # Start local dev server
pnpm check     # TypeScript type-check
pnpm build     # Build static site to ./dist
```

### GitHub OAuth Proxy

- Frontend callback: `public/auth.html`
- Cloudflare Worker token exchange: `gh-auth-worker.js`

## Credits & License

Originally forked from [MinhasKamal/DownGit](https://github.com/MinhasKamal/DownGit), enhanced and rebuilt by [Saiya](https://github.com/oe/DownGit). Licensed under the [MIT License](./LICENSE).
