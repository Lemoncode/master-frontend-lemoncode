# 07 View Transitions

> Node.js 24.15 LTS + pnpm required. See [SETUP-PNPM.md](../../SETUP-PNPM.md).

Smooth page-to-page animations using Astro's `ClientRouter`.

## 1. Add the router

`./src/layouts/layout.astro`

```diff
---
+import { ClientRouter } from "astro:transitions";
// (...)
---
<head>
... other head elements ...
+<ClientRouter />
</head>
```

## 2. Name the shared transition element

`./src/pods/post/components/body.astro`

```diff
<h1
class="text-tbase-500/90 text-5xl leading-[1.1] font-bold"
id="article-section-heading"
+transition:name={`${entry.title}-title`}
  >
```

`./src/pods/post-collection/components/post-card.astro`

```diff
<h3
class="group-hover:text-primary-700 text-tbase-500/90 text-xl font-bold transition-colors duration-300"
+ transition:name={`${post.title}-title`}
>
```

## 3. Fix dark-mode toggle across transitions

`./src/components/header.astro`

```diff
- <script>
-  const button = document.getElementById('theme-toggle');
-  const html = document.documentElement;
-  const storedTheme = localStorage.getItem('theme');
-
-  if (storedTheme) {
-    html.classList.toggle('dark', storedTheme === 'dark');
-  }
-  if (!storedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches) {
-    html.classList.add('dark');
-  }
-
-  button?.addEventListener('click', () => {
-    html.classList.toggle('dark');
-    localStorage.setItem('theme', html.classList.contains('dark') ? 'dark' : 'light');
-  });
- </script>
+ <script>
+  const handleThemeToggle = () => {
+    const html = document.documentElement;
+    html.classList.toggle('dark');
+    localStorage.setItem('theme', html.classList.contains('dark') ? 'dark' : 'light');
+  };
+
+  const initThemeToggle = () => {
+    const button = document.getElementById('theme-toggle');
+    const html = document.documentElement;
+    const storedTheme = localStorage.getItem('theme');
+
+    if (storedTheme) {
+      html.classList.toggle('dark', storedTheme === 'dark');
+    }
+    if (!storedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches) {
+      html.classList.add('dark');
+    }
+
+    // After a navigation the header is a new element, so the listener is added to the new button
+    button?.addEventListener('click', handleThemeToggle);
+  };
+
+  // First load
+  initThemeToggle();
+
+  // After every ClientRouter navigation: the new page replaces the <html> attributes
+  // (losing the `dark` class) and the header, so apply the theme and bind the button again
+  document.addEventListener('astro:after-swap', initThemeToggle);
+ </script>
```

## 4. Re-init the other scripts on `astro:page-load`

The same problem hits every script that binds its events only once: after a `ClientRouter` navigation the new DOM has no listeners, so the code-block copy button and the newsletter forms stop working. Init them on `astro:page-load`, which fires on the first load **and** after every navigation.

`./src/components/markdown-renderer.astro`

```diff
-  document.addEventListener('DOMContentLoaded', () => {
+  // astro:page-load runs on the first load and after every ClientRouter navigation
+  document.addEventListener('astro:page-load', () => {
    document.querySelectorAll('.copy-btn').forEach(btn => {
      btn.addEventListener('click', () => copyToClipboard(btn as HTMLButtonElement));
    });
  });
</script>
```

`./src/pods/newsletter/components/newsletter-mini.astro`

```diff
<script>
  import { handleSubmit } from '../newsletter.business';
-  const form = document.getElementById('newsletter-form-mini');
+  // astro:page-load runs on the first load and after every ClientRouter navigation
+  document.addEventListener('astro:page-load', () => {
+    const form = document.getElementById('newsletter-form-mini');

-  if (form && form instanceof HTMLFormElement) {
-    form.addEventListener('submit', e => handleSubmit(e));
-  }
+    if (form && form instanceof HTMLFormElement) {
+      form.addEventListener('submit', e => handleSubmit(e));
+    }
+  });
</script>
```

`./src/pods/newsletter/components/newsletter-wide.astro`

```diff
<script>
  import { handleSubmit } from '../newsletter.business';
-  const form = document.getElementById('newsletter-form-wide');
+  // astro:page-load runs on the first load and after every ClientRouter navigation
+  document.addEventListener('astro:page-load', () => {
+    const form = document.getElementById('newsletter-form-wide');

-  if (form && form instanceof HTMLFormElement) {
-    form.addEventListener('submit', e => handleSubmit(e));
-  }
+    if (form && form instanceof HTMLFormElement) {
+      form.addEventListener('submit', e => handleSubmit(e));
+    }
+  });
</script>
```

---

## What's new in Astro 7

- **`<ClientRouter />`** is the router component (it replaced `<ViewTransitions />` in Astro 5).
- **`astro:transitions` internal constants/helpers removed**: stick to the public API (`<ClientRouter />`, `transition:*` directives, lifecycle events).
- **Lifecycle events unchanged**: `astro:before-preparation`, `astro:after-preparation`, `astro:before-swap`, `astro:after-swap`, `astro:page-load`.

---

## Heads-up

- A component's `<script>` runs **once** on initial load. After a view transition the DOM swaps but scripts don't re-run — hook `astro:after-swap` (theme) or `astro:page-load` (copy button, newsletter) to re-init listeners.
- Dark mode is persisted in `localStorage` and re-applied on `astro:after-swap`: the `<html>` element is kept, but Astro gives it the new page's attributes, so the `dark` class is lost on every navigation. `astro:after-swap` runs right after the swap and before paint, so there is no flash.

---

## Resources

- [Astro: View Transitions](https://docs.astro.build/en/guides/view-transitions/)
- [`<ClientRouter />` reference](https://docs.astro.build/en/guides/view-transitions/#enable-view-transitions-spa-mode)
- [MDN: View Transitions API](https://developer.mozilla.org/en-US/docs/Web/API/View_Transitions_API)
