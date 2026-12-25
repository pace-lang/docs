# Pace Documentation (`pacelang.dev`)

Official documentation, interactive landing page, and engineering blog for the [Pace programming language](https://github.com/pace-lang/pace).

Built with [TanStack Start](https://tanstack.com/start), [Fumadocs](https://fumadocs.dev), Tailwind CSS v4, and Bun.

## Getting Started

```bash
bun install
bun run dev
```

## Scripts

| Command | Description |
| --- | --- |
| `bun run dev` | Start the local Vite dev server |
| `bun run build` | Build and prerender the site to `.output/public` |
| `bun run start` | Serve the built static output locally |
| `bun run types:check` | Run TypeScript type checking (`tsc --noEmit`) |
| `bun run lint` | Lint with Biome |
| `bun run format` | Format with Biome |

## Structure

- `content/` — MDX documentation pages and blog posts
- `src/routes/` — Landing page, docs, blog, search, RSS, and `llms.txt` routes
- `src/components/docs/` — Interactive playground, CLI explorer, comparisons, and benchmark components
- `src/styles/app.css` — Theme tokens (Pace orange/amber/crimson palette on warm charcoal dark surfaces)
- `public/` — Static assets including `logo.png`, `favicon.ico`, and install scripts (`install.sh`, `install.ps1`)
