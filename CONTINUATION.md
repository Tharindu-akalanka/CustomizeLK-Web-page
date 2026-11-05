# CustomizeLK project handoff

**Updated:** 21 October 2026  
**Purpose:** Give Claude, Antigravity, or another coding assistant enough project context to continue work safely.

## Start here

1. Read this file, then read `README.md` and `package.json`.
2. Inspect `git status` before editing. The checkout was already on branch `main` with substantial uncommitted work when this handoff was written. Those changes are active project work: preserve them, do not reset, clean, revert, or replace them. Do not assume the current branch is clean or that changes are committed.
3. Read the specific route and component involved before changing it. Follow the existing Next.js App Router and TypeScript patterns.
4. Ask the project owner when a product decision is genuinely unclear (for example, prices, order handling, or production deployment). Otherwise make a small, reversible implementation choice and explain it.

## What this project is

CustomizeLK is a Sri Lankan custom footwear and apparel storefront at `customizelk.com`. It is a Next.js App Router project using React, TypeScript, Tailwind CSS 4, and Radix-based UI components. The main customer experiences are browsing custom shoe designs, adding products to a persistent cart, and using interactive shoe and T-shirt artwork customizers.

This is a static-export site deployed to GitHub Pages. Product data for the shop is generated from local image folders at build time. The cart is client-side and persisted in browser storage. There is no checkout/order backend documented in this repository.

## Current project snapshot

At handoff time, branch `main` contained the following uncommitted work:

- Storefront updates to the home page, header, mobile menu, footer, FAQ, contact, facilities, cart, and shop.
- A combined customization experience and dedicated `/customize/shoes` route.
- A T-shirt collection/customizer at `/tshirts`.
- New shoe panel masks, T-shirt print placement utilities, mockup imagery, and two Node test files.
- New images and prompts under `output/` and `public/images/`.

The main customization and asset files are new/untracked in that snapshot. Keep them along with modified tracked files. The exact state can change after the handoff, so use the live Git status as the source of truth.

### Main routes

| Route | Implementation | Purpose |
| --- | --- | --- |
| `/` | `src/app/page.tsx`, `src/components/home/*` | Storefront home and launch areas |
| `/shop` | `src/app/shop/page.tsx`, `src/app/shop/ShopClient.tsx` | Shoe catalog, filtering and sorting |
| `/shop/[id]` | `src/app/shop/[id]/page.tsx` | Product detail |
| `/customize` | `src/app/customize/page.tsx` | Combined customization entry |
| `/customize/shoes` | `src/app/customize/shoes/page.tsx` | Shoe-first customizer |
| `/tshirts` | `src/app/tshirts/page.tsx` | T-shirt shopping and customizer |
| `/faqs`, `/contact`, `/facilities` | `src/app/*/page.tsx` | Supporting information pages |

### Key implementation areas

- `src/components/customize/CustomizationStudio.tsx`: chooses/displays the customization experience.
- `src/components/customize/ShoeStudio.tsx`: shoe artwork editing and preview.
- `src/components/customize/TshirtStudio.tsx` and `TshirtMockup.tsx`: T-shirt editing and garment mockups.
- `src/lib/shoe-regions.ts`: region masks for the left and right shoe photographs. Coordinates are tied to the reference assets; do not resize or swap the reference images without revisiting the paths.
- `src/lib/tshirt-placement.ts`: print sizes, bounds, rotation normalization, and artwork fitting.
- `src/lib/custom-preview.ts`: shared uploaded-artwork/preview types and helpers.
- `src/lib/shop-data.ts`: reads image folders under `public/images/arts` and creates shoe products at build time. Prices and product titles are partly mapped in this file; check before changing catalog pricing or ordering.
- `src/store/useCartStore.ts`, `src/components/cart/CartSheet.tsx`: persisted cart and cart UI.
- `src/app/actions/generate-preview.ts`: Gemini-based server action for AI preview. It needs `GOOGLE_API_KEY` in a local `.env.local` for local use. Never print, commit, or copy secret values into handoff notes.
- `output/mockup-prompts.md`: prompts and asset notes for the mockup imagery in `public/images/mockups/`.
- `tests/shoe-regions.test.mjs`, `tests/tshirt-placement.test.mjs`: focused regression checks for masks and T-shirt placement.

## Setup and local work

Requirements: Node.js 20 or compatible, npm, and the checked-in `package-lock.json`.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. For AI image preview, provide `GOOGLE_API_KEY` in an ignored `.env.local` file. The rest of the storefront/customizer should be inspected separately from that optional AI action.

Available package scripts:

- `npm run dev` — local Next.js development server.
- `npm run build` — Next.js production build/static export to `out/`.
- `npm run lint` — ESLint.
- `npm run deploy` — `gh-pages -d out` (manual deployment path; review before using).

The current tests use Node's test runner and `sharp`, and import TypeScript source directly. If running those tests is needed, first check the current Node version and dependencies because native TypeScript import support can vary by Node release.

## Deployment and routing notes

- `next.config.ts` sets `output: "export"`, `trailingSlash: true`, and unoptimized images. It has a commented `basePath` setting.
- `.github/workflows/deploy.yml` builds on pushes to `main` and deploys the `out/` directory to GitHub Pages. The workflow uses `actions/configure-pages` with Next.js static-site configuration, which manages the Pages base path during CI.
- `CNAME` contains `customizelk.com`.
- Keep the custom domain, repository Pages URL/base-path behavior, static export, and links/assets in mind when changing routing. Verify that internal links and generated asset paths work both locally and on the published site.
- **Check before changing AI preview deployment:** `src/app/actions/generate-preview.ts` is a server action that reads a file from disk and calls Gemini, while GitHub Pages serves static files and does not provide a Next.js server runtime. Local success does not establish that this feature works on the deployed site. Decide with the owner whether AI preview is local-only, should call a separately hosted backend, or should be removed/disabled in static production.

## Known caveats to investigate as relevant

- `src/lib/shop-data.ts` assigns prices based on sorted category/file iteration and then shuffles results. Adding/renaming/reordering artwork files can affect the price mapping; confirm the intended product/price mapping before catalog changes.
- The catalog type/gender/badge fields are generated deterministically from a filename hash and are described in code as demo/filter values. Do not present them as verified inventory facts.
- There is no checkout, payment, inventory, or order-submission backend visible in the current repository. Avoid implying that adding to cart places an order.
- The README was updated alongside this guide to replace the default Next.js starter text with project-specific setup and handoff instructions.

## Working agreements for the next assistant

- Preserve the user's current working tree and assets. Review diffs before editing, and do not discard changes just to get a clean branch.
- Keep the UX responsive and consistent with the existing CustomizeLK styling and shared layout components.
- Keep shoe mask edits aligned with their specific reference photograph and T-shirt print-area edits aligned with the named physical print sizes.
- Do not expose `.env.local` contents. It is ignored by Git; only document the variable name `GOOGLE_API_KEY`.
- Do not deploy, publish, or overwrite production state unless the owner specifically asks.
- When finishing a task, report changed files, the checks actually performed, and any limitation that affects real customer use.

## Prompt to continue in Claude or Antigravity

> Continue the existing CustomizeLK project in this checkout. Read `CONTINUATION.md` and `README.md` first, inspect the current Git status, and preserve all existing uncommitted work. Then work on this request: **[describe the next task here]**. Before editing, trace the relevant route/component and note any deployment or static-export implications. Make the requested change, verify it in the project where appropriate, and summarize what changed and what remains unresolved. Do not expose secrets or deploy unless explicitly asked.
