# CustomizeLK

A custom footwear and apparel storefront for Sri Lanka. Live site: [customizelk.com](https://customizelk.com)

## Features

- Shoe catalogue with filtering and sorting
- Shoe and T-shirt artwork customizers
- Shopping cart saved in the browser

The site does not yet have checkout or payments.

## Tech stack

Next.js (App Router), React, TypeScript, Tailwind CSS, Zustand

## Run locally

Requires Node.js 20.9 or newer.

```sh
npm ci
npm run dev
```

Open http://localhost:3000.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build the static site into `out/` |
| `npm run lint` | Run ESLint |

## Deployment

Pushing to `main` deploys the site to GitHub Pages through GitHub Actions.

## Note on AI preview

The AI preview code needs a server and a `GOOGLE_API_KEY`. GitHub Pages serves only static files, so it does not run on the live site. Never commit `.env.local`.