import { glob } from "astro/loaders";
import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { SECTIONS, type Section } from "./consts";

// One Markdown file in src/content/blog/ = one post. The file name is the URL: foo.md -> /posts/foo/
const blog = defineCollection({
	loader: glob({ base: "./src/content/blog", pattern: "**/*.{md,mdx}" }),
	schema: z.object({
		title: z.string(),
		description: z.string(),
		pubDate: z.coerce.date(),
		updatedDate: z.coerce.date().optional(),
		section: z.enum(Object.keys(SECTIONS) as [Section, ...Section[]]),
		// Image under public/, e.g. "/images/lisbon.png". Shown at the top of the post.
		heroImage: z.string().optional(),
		heroAlt: z.string().default(""),
		// Pinned on the homepage. If several posts are featured, the newest one wins.
		featured: z.boolean().default(false),
		// Drafts show in `npm run dev` only, never on the live site.
		draft: z.boolean().default(false),
	}),
});

// One Markdown file in src/content/projects/ = one entry on /projects/.
const projects = defineCollection({
	loader: glob({ base: "./src/content/projects", pattern: "**/*.md" }),
	schema: z.object({
		title: z.string(),
		description: z.string(),
		role: z.string(),
		period: z.string(),
		url: z.string().url().optional(),
		// Lower numbers come first.
		order: z.number().default(0),
	}),
});

export const collections = { blog, projects };
