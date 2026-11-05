# CustomizeLK

CustomizeLK is a Sri Lankan custom footwear and apparel storefront built with Next.js, React, TypeScript, and Tailwind CSS. It includes a shoe catalog, persistent client-side cart, and interactive shoe and T-shirt artwork customizers.

## Continue the project

Start with [CONTINUATION.md](CONTINUATION.md). It describes the current project structure and working state, key routes and files, setup, deployment, known caveats, and a reusable prompt for Claude or Antigravity. Check the current Git status before editing; preserve any existing user changes.

## Local development

Requirements: Node.js 20 or compatible and npm.

```sh
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

AI-generated preview uses the `GOOGLE_API_KEY` environment variable. For local development, put it in `.env.local`; never commit that file or expose its contents. This app is configured for static export and GitHub Pages, so see the continuation guide before changing server-backed features or deployment behavior.

## Commands

- `npm run dev` starts the development server.
- `npm run build` builds the static site into `out/`.
- `npm run lint` runs ESLint.
- `npm run deploy` publishes `out/` using `gh-pages` (manual deployment).

GitHub Actions deploys the `main` branch to GitHub Pages. The custom domain is configured in `CNAME`.
