import { defineCollection } from 'astro:content';
import { docsLoader, i18nLoader } from '@astrojs/starlight/loaders';
import { docsSchema, i18nSchema } from '@astrojs/starlight/schema';

export const collections = {
  docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }),
  // Starlight always reads this collection; an empty en.json keeps Astro from
  // warning that it does not exist. Add UI string overrides there if needed.
  i18n: defineCollection({ loader: i18nLoader(), schema: i18nSchema() }),
};
