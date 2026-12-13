import fs from "node:fs";
import { satteri, satteriHeadingIdsPlugin } from "@astrojs/markdown-satteri";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import vue from "@astrojs/vue";
import tailwind from "@tailwindcss/vite";
import { defineConfig, envField, fontProviders } from "astro/config";
import discogsCollection from "astro-discogs-collection";
import expressiveCode from "astro-expressive-code";
import icon from "astro-icon";
import mtgCollection from "astro-mtg-collection";
import robotsTxt from "astro-robots-txt";
import webmanifest from "astro-webmanifest";
import { satteriAdmonitionsPlugin } from "./src/plugins/admonitions";
import { satteriGithubCardPlugin } from "./src/plugins/github-cards";
import {
	satteriAutolinkHeadingsPlugin,
	satteriExternalLinksPlugin,
	satteriFootnoteLabelPlugin,
	satteriLightboxImagesPlugin,
	satteriReadingTimePlugin,
	satteriUnwrapImagesPlugin,
} from "./src/plugins/satteri";
import { expressiveCodeOptions, siteConfig } from "./src/site.config";

// Vite 6+ no longer copies `.env` values onto `process.env` — it only exposes them via
// `import.meta.env`. `astro-discogs-collection` reads `process.env.DISCOGS_*` directly (see its
// README), so without this it always reports missingConfig even with a populated `.env`. Node's
// built-in loader populates process.env for us; it's a no-op if the vars are already set (CI, etc).
try {
	process.loadEnvFile();
} catch {
	// no .env file present (e.g. CI providing real env vars directly) — fine, ignore.
}

// https://astro.build/config
export default defineConfig({
	site: siteConfig.url,
	compressHTML: true,
	fonts: [
		{
			provider: fontProviders.local(),
			name: "MonoLisa",
			cssVariable: "--font-monolisa",
			// "fallback" (vs. the default "swap") — ~100ms block period like "optional", but
			// (unlike "optional") keeps a ~3s window where it'll still swap in once the font
			// arrives instead of giving up on that page view for good. Tried "optional" first:
			// its zero swap window means if the font isn't ready within ~100ms it never appears
			// for that load at all — and dev serves local assets with no-cache headers, so every
			// reload is a cold fetch that reliably misses that window in Chrome specifically
			// (Firefox/Safari are looser about it), i.e. MonoLisa silently never rendered there.
			// "swap" (the original default) was the other extreme — a huge CLS hit (~0.38):
			// Astro's auto-generated fallback metrics get close but not pixel-identical, and that
			// few-px mismatch shifted content above the vinyl grid, cascading into the whole
			// ~3500px-tall grid moving (see docs/lighthouse findings, 2026-08-27).
			display: "fallback",
			options: {
				variants: [
					{
						src: ["./src/assets/fonts/MonoLisaNormal.woff2"],
						weight: "100 900",
						style: "normal",
					},
					{
						src: ["./src/assets/fonts/MonoLisaItalic.woff2"],
						weight: "100 900",
						style: "italic",
					},
				],
			},
		},
		{
			// Headline face — Bricolage Grotesque via Fontsource, not Google's own CDN: Astro's
			// `fontsource()` provider downloads the woff2 at build time and serves it from our own
			// domain, same self-hosting story as MonoLisa above, without hand-vendoring the file.
			// Requesting a weight *range* (rather than a single number) is what tells Fontsource
			// this is a variable-font request; Fontsource then ships the "standard" axis slug for
			// this family, which bundles the `opsz` axis in alongside `wght` — needed for the
			// wonky-at-display-size character that's the whole reason this face was picked over a
			// cleaner geometric grotesk.
			provider: fontProviders.fontsource(),
			name: "Bricolage Grotesque",
			cssVariable: "--font-bricolage",
			weights: ["200 800"],
			styles: ["normal"], // no italic use yet — see MonoLisa's italic-preload note above
			// Same "fallback" tradeoff as MonoLisa, and the same reason: Astro's auto-generated
			// fallback metrics are close but not pixel-identical, and a headline's larger type
			// size makes that few-px mismatch more visible, not less.
			display: "fallback",
		},
		{
			// Handwriting for collage notes and captions (docs/collage.md).
			provider: fontProviders.fontsource(),
			name: "Reenie Beanie",
			cssVariable: "--font-hand",
			weights: [400],
			styles: ["normal"],
			display: "swap",
		},
	],
	integrations: [
		// Shared components from @furioursus/ui (docs/components.md).
		vue(),
		expressiveCode(expressiveCodeOptions),
		icon({
			iconDir: "src/assets/icons",
			include: {
				mdi: ["*"],
			},
		}),
		discogsCollection(),
		// cacheImages: false — CardTile.astro renders straight against Scryfall's own hosted
		// imageUrl (plain <img>, no astro:assets), so there's no local cache for this to populate.
		// Also sidesteps ephemeral hosting downloading ~6,200 images every single build just to
		// discard them — nothing persists between builds there anyway. See docs/mtg.md.
		mtgCollection({ cacheImages: false }),
		sitemap(),
		mdx(),
		robotsTxt(),
		webmanifest({
			// See: https://github.com/alextim/astro-lib/blob/main/packages/astro-webmanifest/README.md
			name: siteConfig.title,
			description: siteConfig.description,
			lang: siteConfig.lang,
			icon: "public/icon.svg", // the source for generating favicon & icons
			icons: [
				{
					src: "icons/apple-touch-icon.png", // used in src/components/BaseHead.astro L:26
					sizes: "180x180",
					type: "image/png",
				},
				{
					src: "icons/icon-192.png",
					sizes: "192x192",
					type: "image/png",
				},
				{
					src: "icons/icon-512.png",
					sizes: "512x512",
					type: "image/png",
				},
			],
			start_url: "/",
			background_color: siteConfig.backgroundColor,
			theme_color: siteConfig.themeColor,
			display: "standalone",
			config: {
				insertFaviconLinks: false,
				insertThemeColorMeta: false,
				insertManifestLink: false,
			},
		}),
	],
	markdown: {
		processor: satteri({
			features: { directive: true },
			mdastPlugins: [
				satteriUnwrapImagesPlugin(),
				satteriReadingTimePlugin(),
				satteriGithubCardPlugin(),
				satteriAdmonitionsPlugin(),
			],
			hastPlugins: [
				satteriHeadingIdsPlugin(),
				satteriAutolinkHeadingsPlugin(),
				satteriFootnoteLabelPlugin(),
				satteriExternalLinksPlugin(),
				satteriLightboxImagesPlugin(),
			],
		}),
	},
	vite: {
		plugins: [tailwind(), rawFonts([".ttf", ".woff", ".woff2"]), freshDevImages()],
		server: {
			// Vite rejects any request whose Host header isn't in this list, so reaching the dev
			// server by its tailnet name needs the name allowed here or it serves a blank error
			// page. `npm run dev:remote` sets TAILSCALE_HOST; the `.ts.net` fallback keeps a bare
			// `astro dev --host` working too. See docs/dev-server.md.
			allowedHosts: [process.env.TAILSCALE_HOST ?? ".ts.net"],
		},
	},
	env: {
		schema: {
			WEBMENTION_API_KEY: envField.string({ context: "server", access: "secret", optional: true }),
			// Domain registered with webmention.io, if it differs from the `site` hostname above (e.g. a verified `www.` subdomain).
			WEBMENTION_DOMAIN: envField.string({ context: "server", access: "public", optional: true }),
			WEBMENTION_URL: envField.string({ context: "client", access: "public", optional: true }),
			WEBMENTION_PINGBACK: envField.string({ context: "client", access: "public", optional: true }),
			// Last.fm's API only grants write/session access via a separate user-auth handshake —
			// a bare api_key is read-only, so shipping it to the client (needed for the live
			// now-playing widget's browser-side polling, see docs/lastfm.md) carries the same risk
			// as any other public, rate-limited API key. "client" context makes it readable from
			// both `music.astro`'s frontmatter (build-time stats fetch) and its client <script>
			// (live polling) via the same `astro:env/client` import.
			LASTFM_API_KEY: envField.string({ context: "client", access: "public", optional: true }),
			LASTFM_USERNAME: envField.string({ context: "client", access: "public", optional: true }),
			// GoatCounter site code (the `xxx` in `xxx.goatcounter.com`) — inherently public, it's
			// embedded directly in the tracking script's `src` for anyone to see. See docs/analytics.md.
			GOATCOUNTER_CODE: envField.string({ context: "client", access: "public", optional: true }),
		},
	},
});

function rawFonts(ext: string[]) {
	return {
		name: "vite-plugin-raw-fonts",
		// @ts-expect-error:next-line
		transform(_, id) {
			if (ext.some((e) => id.endsWith(e))) {
				const buffer = fs.readFileSync(id);
				return {
					code: `export default ${JSON.stringify(buffer)}`,
					map: null,
					moduleType: "js",
				};
			}
		},
	};
}

// Dev only: stops the browser caching /_image for a year, so a rebuilt asset shows up on reload.
// See docs/collage.md.
function freshDevImages() {
	return {
		name: "vite-plugin-fresh-dev-images",
		apply: "serve" as const,
		// @ts-expect-error:next-line
		configureServer(server) {
			// @ts-expect-error:next-line
			server.middlewares.use((req, res, next) => {
				if (req.url?.startsWith("/_image")) {
					const setHeader = res.setHeader.bind(res);
					// @ts-expect-error:next-line
					res.setHeader = (name, value) =>
						setHeader(name, String(name).toLowerCase() === "cache-control" ? "no-cache" : value);
					const writeHead = res.writeHead.bind(res);
					// @ts-expect-error:next-line
					res.writeHead = (status, ...rest) => {
						const headers = rest.find(
							(item) => item && typeof item === "object" && !Array.isArray(item),
						);
						if (headers) {
							for (const key of Object.keys(headers)) {
								if (key.toLowerCase() === "cache-control") headers[key] = "no-cache";
							}
						}
						return writeHead(status, ...rest);
					};
				}
				next();
			});
		},
	};
}
