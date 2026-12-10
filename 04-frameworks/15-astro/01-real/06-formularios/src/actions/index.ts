import { defineAction } from 'astro:actions';
import { addLike, getLikes } from './repository';
import type { LikesResponse } from './model';
import { Resend } from 'resend';
import { RESEND_API_KEY, FROM_EMAIL, TO_EMAIL } from 'astro:env/server';
import { z } from 'astro/zod';

const resend = new Resend(RESEND_API_KEY);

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
  sendSubscription: defineAction({
    accept: 'form',
    input: z.object({
      email: z.email('Invalid email'),
    }),
    handler: async ({ email }) => {
      // Resend does not throw on API errors: it returns { data, error }
      const { error } = await resend.emails.send({
        from: FROM_EMAIL,
        to: TO_EMAIL,
        subject: 'New newsletter subscription',
        html: `<p>New subscriber: <strong>${email}</strong></p>`,
      });
      if (error) {
        return { success: false, message: 'There was an error sending the e-mail ❌' };
      }
      return { success: true, message: 'E-mail sent successfully ✅' };
    },
  }),
};
