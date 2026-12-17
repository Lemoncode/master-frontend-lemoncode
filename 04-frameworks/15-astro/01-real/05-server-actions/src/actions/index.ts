import { defineAction } from 'astro:actions';
import { addLike, getLikes } from './repository';
import type { LikesResponse } from './model';
import { z } from 'astro/zod';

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
};
