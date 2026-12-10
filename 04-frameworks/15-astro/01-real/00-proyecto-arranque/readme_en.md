# Real Project — Starter

> Node.js 24.15 LTS + pnpm required (Astro 7 needs Node >= 22.23.4). See [SETUP-PNPM.md](../../SETUP-PNPM.md).

A personal dev blog with a posts list, a post detail page, and an "About" page with work experience.

## 1. The starting point

![Empty starter project](./content/01-empty-starter.png)

## 2. Install and run

```bash
pnpm install
```

```bash
pnpm dev
```

Open http://localhost:4321/.

## 3. Build-script approval (pnpm 10+)

Already preconfigured in `pnpm-workspace.yaml`:

```yaml
allowBuilds:
  sharp: true
```

`sharp` (image processing) needs to compile its native binaries. Since Astro 7 uses Vite 8, `esbuild` is no longer installed.

If you see `[ERR_PNPM_IGNORED_BUILDS]` elsewhere:

```bash
pnpm approve-builds --all
```

## 4. Project structure

- **Assets** — SVG icons and shapes.
- **Styles** — global styles + Tailwind config.
- **Components** — reusable building blocks.
- **Layouts** — page wrappers (with named slots in this project).
- **Pages** — actual routes, composed from layouts + components.
- **Pods** — encapsulated feature islands (own components, services, models).

Tailwind is already wired in `astro.config.mjs`. If TypeScript complains about the plugins array:

```diff
export default defineConfig({
  vite: {
-    plugins: [tailwindcss()],
+    plugins: /** @type {any} */ ([tailwindcss()]),
  },
});
```

Imports use the `#` prefix (e.g. `#components/hero.astro`) instead of long relative paths. It is defined in the `imports` field of `package.json` (Node subpath imports) and in `paths` in `tsconfig.json`.

---

## What's new in Astro 7

- **Node.js 22.23.4+ required** (24.15 LTS recommended).
- **Vite 8 integrated**: faster dev server and hot-reload.
- **Stricter Rust compiler**: now the only `.astro` compiler — unclosed non-void tags are errors and invalid HTML nesting (e.g. `<div>` inside `<p>`) is no longer auto-fixed.
- **`src/fetch.ts` is a reserved file** (advanced routing): don't use that name for your own code.

---

## Resources

- [Astro: Project structure](https://docs.astro.build/en/basics/project-structure/)
- [Astro + Tailwind CSS](https://docs.astro.build/en/guides/styling/#tailwind)
- [Pods pattern (Lemoncode)](https://lemoncode.net/lemoncode-blog/2018/3/16/folder-pattern-in-react)
- [pnpm: blocked install scripts (`allowBuilds`)](https://pnpm.io/settings)
