// Site-wide settings. Edit these and every page picks them up.

export const SITE_TITLE = "Clément Bosle";
export const SITE_DESCRIPTION = "Notes on tech, life, and things that I find cool.";

// Top navigation, in order. `href` must match a page in src/pages/.
export const NAV = [
	{ label: "About", href: "/about/" },
	{ label: "Writings", href: "/writings/" },
	{ label: "Projects", href: "/projects/" },
];

// Post sections. The key is what you write in a post's `section:` field.
// Adding one here also adds its filter and its /writings/<key>/ page.
export const SECTIONS = {
	life: "Life",
	tech: "Tech",
	finds: "Finds",
} as const;

export type Section = keyof typeof SECTIONS;

// Links shown under the About blurb and in the footer. Add or remove freely.
export const LINKS = [
	{ label: "RSS", text: "rss.xml", href: "/rss.xml" },
	{ label: "GitHub", text: "github.com/Cyberoiide", href: "https://github.com/Cyberoiide" },
	// { label: "Email", text: "you at example.com", href: "mailto:you@example.com" },
];
