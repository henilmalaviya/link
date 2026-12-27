# Link

A link shortener at [link.henil.dev](https://link.henil.dev).

## Stack

- SvelteKit 2 and Svelte 5, Tailwind CSS 4, shadcn-svelte
- [Convex](https://convex.dev) for data, auth and analytics (`src/convex`)
- Hosted on Cloudflare Workers through `@sveltejs/adapter-cloudflare`

## Development

```sh
bun install
bun run dev
```

Copy the public variables into `.env` first: `PUBLIC_CONVEX_URL`, `PUBLIC_APP_DOMAIN`, `PUBLIC_CONTACT_EMAIL` and `PUBLIC_COMPANY_NAME`.

Other scripts: `bun run build`, `bun run check`, `bun run lint` and `bun run format`.

To run the built Worker locally in `workerd`, run `bun run build` and then `bunx wrangler dev`.

## Deployment

Cloudflare Workers Builds deploys the `link-web` Worker on every push to `main`.

- Build command: `bun run build:deploy`, which runs `convex deploy --cmd 'bun run build'`
- Deploy command: `npx wrangler deploy`
- Build variables: the four `PUBLIC_*` variables above and `CONVEX_DEPLOY_KEY`

`wrangler.jsonc` points at the adapter output in `.svelte-kit/cloudflare`. `convex deploy` pushes the Convex functions in the same build.

## How a short link works

`src/routes/[slug]/+page.server.ts` looks the slug up in Convex and returns a 302 to the target. An unknown slug returns 404 and an archived link returns 410. The click is recorded with `platform.ctx.waitUntil`, so it finishes after the redirect is sent. The client IP comes from `cf-connecting-ip`.
