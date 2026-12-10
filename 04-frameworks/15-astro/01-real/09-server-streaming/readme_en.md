# Server Streaming

> Node.js 24.15 LTS + pnpm required. See [SETUP-PNPM.md](../../SETUP-PNPM.md).

## SSG, SSR and Hybrid

- **SSG**: HTML generated at build.
- **SSR**: HTML generated per request.
- **Hybrid**: both in the same project — opt a page into SSR with `export const prerender = false`.

## 1. Create a new project

```bash
pnpm create astro@latest
```

If pnpm warns about ignored build scripts (`sharp`), run `pnpm approve-builds`.

## 2. Add the Node adapter (SSR)

```bash
pnpm add @astrojs/node
```

`./astro.config.mjs`

```diff
// @ts-check
import { defineConfig } from 'astro/config';
+ import node from '@astrojs/node';

export default defineConfig({
+  adapter: node({
+    mode: 'standalone',
+  }),
});
```

## 3. Animal API

`./src/api/animal.api.ts`

```ts
export async function getRandomDogImage(): Promise<string> {
  const imageError =
    "https://www.publicdomainpictures.net/pictures/190000/nahled/sad-dog-1468499671wYW.jpg";

  const res = await fetch("https://dog.ceo/api/breeds/image/random");
  const response: { message?: string } = await res.json();
  return response?.message ?? imageError;
}

export async function getRandomCatImage(): Promise<string> {
  const res = await fetch("https://api.thecatapi.com/v1/images/search");
  const data: { url: string }[] = await res.json();
  return data[0].url;
}
```

## 4. Use the API in the home page

`./src/pages/index.astro`

```astro
---
import { getRandomDogImage, getRandomCatImage } from '../api/animal.api';

const dogImage = await getRandomDogImage();
const catImage = await getRandomCatImage();
---

<html>
  <head>
    <meta charset="UTF-8" />
    <title>Random Dog and Cat Images</title>
  </head>
  <body>
    <h1>🐶 Random Dog Image</h1>
    <img
      src={dogImage}
      alt="Random dog"
      style="max-width: 400px"
    />

    <h1>🐱 Random Cat Image</h1>
    <img
      src={catImage}
      alt="Random cat"
      style="max-width: 400px"
    />
  </body>
</html>
```

`pnpm build` → static HTML in `dist/`.

## 5. Opt into SSR

`./src/pages/index.astro`

```diff
---
+ export const prerender = false;
const dogImage = await getRandomDogImage();
const catImage = await getRandomCatImage();
---
```

Run `pnpm build` again: there is no `dist/client/index.html` anymore. The page is compiled into the server bundle (`dist/server/`) and rendered on each request.

## 6. Simulate a slow cat fetch

```diff
export async function getRandomCatImage(): Promise<string> {
  const res = await fetch("https://api.thecatapi.com/v1/images/search");
  const data: { url: string }[] = await res.json();

+  // ⏳ Add a 5-second delay
+  await new Promise(resolve => setTimeout(resolve, 5000));

  return data[0].url;
}
```

Reload — the whole page waits 5s.

## 7. Split into components

`./src/components/dog.astro`

```astro
---
import { getRandomDogImage } from '../api/animal.api';
const dogImage = await getRandomDogImage();
---
<h1>🐶 Random Dog Image</h1>
<img
  src={dogImage}
  alt="Random dog"
  style="max-width: 400px"
/>
```

`./src/components/cat.astro`

```astro
---
import { getRandomCatImage } from '../api/animal.api';
const catImage = await getRandomCatImage();
---

<h1>🐱 Random Cat Image</h1>
<img
  src={catImage}
  alt="Random cat"
  style="max-width: 400px"
/>
```

`./src/pages/index.astro`

```diff
---
export const prerender = false;
+ import Dog from '../components/dog.astro';
+ import Cat from '../components/cat.astro';
- import { getRandomDogImage, getRandomCatImage } from '../api/animal.api';
- const dogImage = await getRandomDogImage();
- const catImage = await getRandomCatImage();
---

<html>
  <head>
    <meta charset="UTF-8" />
    <title>Random Dog and Cat Images</title>
  </head>
  <body>
+    <Dog/>
+    <Cat/>
-    <h1>🐶 Random Dog Image</h1>
-    <img
-      src={dogImage}
-      alt="Random dog"
-      style="max-width: 400px"
-    />
-
-    <h1>🐱 Random Cat Image</h1>
-    <img
-      src={catImage}
-      alt="Random cat"
-      style="max-width: 400px"
-    />
  </body>
</html>
```

Astro streams the HTML by default: the dog's HTML is sent right away (~0.2 s) and the cat's arrives when its `await` finishes (~5 s), in the same response.

## 8. Force deferred rendering with `server:defer`

```diff
    <Dog/>
-    <Cat/>
+    <Cat server:defer>
+      <div slot="fallback">
+        <span style="color: green; font-size: 2.5rem;">🐱 Loading cat image...</span>
+      </div>
+    </Cat>
  </body>
```

With `server:defer` the page responds immediately with the fallback (~0.4 s). The cat is no longer part of that response: a small script in the page requests it from `/_server-islands/Cat` and swaps it in when it arrives. This is a **server island**.

## Summary

- SSG: HTML built once.
- SSR: HTML per request (`prerender = false`).
- Hybrid: mix both.
- Streaming: ships HTML in chunks.
- `server:defer`: defer a component so it doesn't block the initial response; supports a `fallback` slot.

---

## What's new in Astro 7

- **Server Islands** (stable since Astro 5): `server:defer` needs no flag.
- **Queued rendering is the default**: no experimental flag needed anymore.
- **Route caching (`cache`) is stable**: cache SSR route output without an experimental flag.

---

## Resources

- [Astro: SSR and hybrid mode](https://docs.astro.build/en/guides/server-side-rendering/)
- [Astro: Server Islands (`server:defer`)](https://docs.astro.build/en/guides/server-islands/)
- [Upgrade to Astro 7](https://docs.astro.build/en/guides/upgrade-to/v7/)
