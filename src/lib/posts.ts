import { getCollection, type CollectionEntry } from "astro:content";

export type Post = CollectionEntry<"blog">;

// All published posts, newest first. Drafts are kept in dev so you can preview them.
export async function getPosts(): Promise<Post[]> {
	const posts = await getCollection("blog", ({ data }) => import.meta.env.DEV || !data.draft);
	return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}
