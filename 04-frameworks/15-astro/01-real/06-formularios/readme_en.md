# Server Action form with Resend

> Node.js 24.15 LTS + pnpm required. See [SETUP-PNPM.md](../../SETUP-PNPM.md).

Newsletter form: when a user subscribes, send an email via Resend through an Astro Action.

## 1. Install Resend

```bash
pnpm add resend
```

Create a [Resend](https://resend.com/) account and get an API key. Until you verify a domain, Resend only sends from `onboarding@resend.dev` and **only to the email address of your Resend account**, so use that one as `TO_EMAIL`.

## 2. Env vars

`.env`

```
FROM_EMAIL=onboarding@resend.dev
TO_EMAIL=the_email_of_your_resend_account
RESEND_API_KEY=your_resend_api_key_here
```

`./astro.config.mjs`

```diff
export default defineConfig({
  env: {
    schema: {
+      RESEND_API_KEY: envField.string({
+        context: 'server',
+        access: 'secret',
+        optional: false,
+      }),
+      FROM_EMAIL: envField.string({
+        context: 'server',
+        access: 'secret',
+        optional: false,
+      }),
+      TO_EMAIL: envField.string({
+        context: 'server',
+        access: 'secret',
+        optional: false,
+      }),
      CONTENT_ISLAND_SECRET_TOKEN: envField.string({
        context: 'server',
        access: 'secret',
        optional: false,
      }),
    },
  },
});
```

## 3. Add the action

`./src/actions/index.ts`

```diff
+import { Resend } from 'resend';
+import { RESEND_API_KEY, FROM_EMAIL, TO_EMAIL } from 'astro:env/server';

+const resend = new Resend(RESEND_API_KEY);

export const server = {
  addLike: defineAction({
    input: z.string(),
    async handler(slug): Promise<LikesResponse> {
      return { likes: await addLike(slug) };
    },
  }),
  getLikes: defineAction({
    input: z.string(),
    async handler(slug): Promise<LikesResponse> {
      return { likes: await getLikes(slug) };
    },
  }),
+  sendSubscription: defineAction({
+    accept: 'form',
+    input: z.object({
+      email: z.email('Invalid email'),
+    }),
+    handler: async ({ email }) => {
+      // Resend does not throw on API errors: it returns { data, error }
+      const { error } = await resend.emails.send({
+        from: FROM_EMAIL,
+        to: TO_EMAIL,
+        subject: 'New newsletter subscription',
+        html: `<p>New subscriber: <strong>${email}</strong></p>`,
+      });
+      if (error) {
+        return { success: false, message: 'There was an error sending the e-mail ❌' };
+      }
+      return { success: true, message: 'E-mail sent successfully ✅' };
+    },
+  }),
};
```

> `resend.emails.send` does **not throw** when the API fails (wrong key, recipient not allowed…): it returns `{ data, error }`. That's why we check `error` instead of wrapping the call in a `try/catch`, which would never fire.

## 4. Wire the wide newsletter form

`./src/pods/newsletter/components/newsletter-wide.astro`

```diff
<section >
    <form
+      id="newsletter-form-wide"
+      method="POST"
    >
    //(...)
    </form>
</section>


+<script>
+  import { actions } from 'astro:actions';
+  const form = document.getElementById('newsletter-form-wide');

+  const handleSubmit = async (event: Event) => {
+    event.preventDefault();
+    const form = event.target as HTMLFormElement;
+    const sendFormData = new FormData(form);
+    const result = await actions.sendSubscription(sendFormData);
+    if (result.data?.success) {
+      form.reset();
+    }
+  };

+  if (form && form instanceof HTMLFormElement) {
+    form.addEventListener('submit', e => handleSubmit(e));
+  }
+</script>
```

## 5. Extract the submit handler

`./src/pods/newsletter/newsletter.business.ts`

```ts
import { actions } from 'astro:actions';

export const handleSubmit = async (event: Event) => {
  event.preventDefault();
  const form = event.target as HTMLFormElement;
  const sendFormData = new FormData(form);
  const result = await actions.sendSubscription(sendFormData);
  if (result.data?.success) {
    form.reset();
  }
};
```

`./src/pods/newsletter/components/newsletter-wide.astro`

```diff
<script>
-  import { actions } from 'astro:actions';
+  import { handleSubmit } from '../newsletter.business';
  const form = document.getElementById('newsletter-form-wide');

-  const handleSubmit = async (event: Event) => {
-    event.preventDefault();
-    const form = event.target as HTMLFormElement;
-    const sendFormData = new FormData(form);
-    const result = await actions.sendSubscription(sendFormData);
-    if (result.data?.success) {
-      form.reset();
-    }
-  };

  if (form && form instanceof HTMLFormElement) {
     form.addEventListener('submit', e => handleSubmit(e));
  }
</script>
```

## 6. Wire the mini newsletter form

`./src/pods/newsletter/components/newsletter-mini.astro`

```diff
    <form
      class="border-text relative flex items-center justify-between gap-2 rounded-xl border py-2 pr-2 pl-4"
+      id="newsletter-form-mini"
+      method="POST"
      >
     ...
    </form>
</section>

+<script>
+  import { handleSubmit } from '../newsletter.business';
+  const form = document.getElementById('newsletter-form-mini');

+  if (form && form instanceof HTMLFormElement) {
+    form.addEventListener('submit', e => handleSubmit(e));
+  }
+</script>
```

---

## What's new in Astro 7

- **`astro/zod` and Zod 4**: `import { z } from "astro/zod"` uses the Zod 4 bundled with Astro (since Astro 6) — no separate install. That's why the email is validated with `z.email()` (Zod 3 used `z.string().email()`).
- **Stricter Rust compiler**: unclosed non-void tags in the form markup (e.g. a missing `</label>`) are now compile errors instead of being silently fixed.
- **`accept: "form"`**: the action receives the form's `FormData` directly; works with plain HTML forms (optionally enhanced with JS).

---

## Resources

- [Astro: Server Actions with forms](https://docs.astro.build/en/guides/actions/#use-actions-from-html-form-actions)
- [Resend docs](https://resend.com/docs)
- [Zod 4](https://zod.dev/)
