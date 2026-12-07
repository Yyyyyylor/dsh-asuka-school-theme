import { constants } from "node:fs";
import { open } from "node:fs/promises";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";
import z from "@deepseek-ai/schemastery";

//#region src/shared/settings.ts
const ASUKA_MODES = [
	"off",
	"after-class",
	"tokyo3-night"
];
const WALLPAPER_PERIOD_PREFERENCES = [
	"auto",
	"morning",
	"noon",
	"night"
];
const DEFAULT_ASUKA_SETTINGS = Object.freeze({
	mode: "off",
	wallpaperEnabled: true,
	wallpaperPeriod: "auto",
	wallpaperOpacity: .12,
	wallpaperBlurPx: 0,
	decorativeDetails: true,
	reduceMotion: false
});

//#endregion
//#region src/settings.ts
const AsukaThemeSettingsSchema = z.object({
	mode: z.union(ASUKA_MODES.map((mode) => z.const(mode))).default(DEFAULT_ASUKA_SETTINGS.mode),
	wallpaperEnabled: z.boolean().default(DEFAULT_ASUKA_SETTINGS.wallpaperEnabled),
	wallpaperPeriod: z.union(WALLPAPER_PERIOD_PREFERENCES.map((period) => z.const(period))).default(DEFAULT_ASUKA_SETTINGS.wallpaperPeriod),
	wallpaperOpacity: z.number().min(0).max(1).step(.01).default(DEFAULT_ASUKA_SETTINGS.wallpaperOpacity),
	wallpaperBlurPx: z.number().min(0).max(20).step(1).default(DEFAULT_ASUKA_SETTINGS.wallpaperBlurPx),
	decorativeDetails: z.boolean().default(DEFAULT_ASUKA_SETTINGS.decorativeDetails),
	reduceMotion: z.boolean().default(DEFAULT_ASUKA_SETTINGS.reduceMotion)
});

//#endregion
//#region src/shared/wallpapers.ts
const WALLPAPER_ROUTE_PREFIX = "/asuka-school/assets";
const WALLPAPER_ASSET_NAMES = Object.freeze({
	morning: "asuka-after-class.webp",
	noon: "asuka-noon.webp",
	night: "asuka-tokyo3-night.webp"
});
/** Each layer owns its visual treatment so old and new scenes can crossfade cleanly. */
const WALLPAPER_LAYER_PROFILES = Object.freeze({
	morning: {
		maskStart: "rgba(104, 59, 36, 0.90)",
		maskMiddle: "rgba(188, 118, 74, 0.68)",
		maskEnd: "rgba(239, 197, 151, 0.34)",
		filter: "saturate(0.86) sepia(0.14) brightness(0.9) contrast(0.96)"
	},
	noon: {
		maskStart: "rgba(224, 228, 224, 0.92)",
		maskMiddle: "rgba(230, 233, 229, 0.70)",
		maskEnd: "rgba(238, 240, 235, 0.36)",
		filter: "saturate(0.72) brightness(0.88) contrast(0.96)"
	},
	night: {
		maskStart: "rgba(23, 28, 36, 0.90)",
		maskMiddle: "rgba(23, 28, 36, 0.70)",
		maskEnd: "rgba(23, 28, 36, 0.42)",
		filter: "saturate(0.94) brightness(0.9) contrast(1.02)"
	}
});

//#endregion
//#region src/index.ts
const name = "dsh-asuka-school-theme";
const inject = ["settings", "webServer"];
const Config = AsukaThemeSettingsSchema.volatile();
const ASSET_ROUTE_PREFIX = WALLPAPER_ROUTE_PREFIX;
const ASSET_CACHE_CONTROL = "public, max-age=31536000, immutable";
const PUBLIC_ASSETS = Object.freeze([
	{
		name: WALLPAPER_ASSET_NAMES.morning,
		contentType: "image/webp"
	},
	{
		name: WALLPAPER_ASSET_NAMES.noon,
		contentType: "image/webp"
	},
	{
		name: WALLPAPER_ASSET_NAMES.night,
		contentType: "image/webp"
	}
]);
/** Expose the custom settings page and immutable, fixed-name image routes. */
function apply(ctx) {
	ctx.effect(() => ctx.settings.configure({ auto: false }), "asuka-school-theme: custom settings");
	for (const asset of PUBLIC_ASSETS) {
		const filePath = fileURLToPath(new URL(`../assets/public/${asset.name}`, import.meta.url));
		ctx.effect(() => ctx.webServer.register({
			kind: "exact",
			path: `${ASSET_ROUTE_PREFIX}/${asset.name}`,
			auth: "anonymous",
			handler: createAssetHandler(filePath, asset.contentType)
		}), `asuka-school-theme: asset ${asset.name}`);
	}
}
/**
* Build a read-only HTTP handler for one package-owned asset. The request path
* never reaches filesystem resolution, so traversal is impossible by design.
*/
function createAssetHandler(filePath, contentType) {
	return async (request, response) => {
		if (response.destroyed || response.writableEnded) return;
		if (request.method !== "GET" && request.method !== "HEAD") {
			response.writeHead(405, { Allow: "GET, HEAD" });
			response.end();
			return;
		}
		let asset;
		try {
			asset = await open(filePath, constants.O_RDONLY | constants.O_NONBLOCK);
			if (response.destroyed || response.writableEnded) return;
			const metadata = await asset.stat();
			if (response.destroyed || response.writableEnded) return;
			if (!metadata.isFile()) {
				respondNotFound(response);
				return;
			}
			response.writeHead(200, {
				"Content-Type": contentType,
				"Content-Length": metadata.size,
				"Cache-Control": ASSET_CACHE_CONTROL,
				"X-Content-Type-Options": "nosniff"
			});
			if (request.method === "HEAD" || metadata.size === 0) {
				response.end();
				return;
			}
			await pipeline(asset.createReadStream({ end: metadata.size - 1 }), response);
		} catch {
			if (response.destroyed || response.writableEnded) return;
			if (response.headersSent) response.destroy();
			else respondNotFound(response);
		} finally {
			await asset?.close().catch(() => void 0);
		}
	};
}
function respondNotFound(response) {
	response.writeHead(404, { "Cache-Control": "no-store" });
	response.end();
}

//#endregion
export { ASSET_ROUTE_PREFIX, Config, PUBLIC_ASSETS, apply, createAssetHandler, inject, name };