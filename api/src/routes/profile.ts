import { Hono } from "hono";
import type { WorkerBindings } from "../bindings";
import { PixelCanvas } from "../rendering/pixelCanvas";
import { encodeImage, type ImageFormat } from "../rendering/photonCodec";
import { ResponseCache } from "../rendering/responseCache";
import changeGradient from "../rendering/gradient";
import generatePfp from "../rendering/generateProfile";
import { loadRendererAsset } from "../services/rendererAssets";

const routes = new Hono<{ Bindings: WorkerBindings }>();
const responseCache = new ResponseCache(2 * 1024 * 1024, 60 * 60 * 1000);
const cacheControl = "max-age=86400, public";

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
	return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

routes.get("/:overlay/:file", async (c) => {
	const file = c.req.param("file");
	const overlay = c.req.param("overlay");
	const hasExtension = file.includes(".");
	let format = hasExtension ? file.split(".").pop() : "png";
	if (!["png", "jpg", "webp"].includes(format || "")) format = "png";

	let username = hasExtension ? file.split(".")[0] : file;
	if (!username.length) username = "Steve";

	const pfpType = c.req.query("pfp-type") || "normal";
	const flip = c.req.query("flip") === "true";
	const noBackdrop = c.req.query("no-backdrop") === "true";
	const gradient = c.req.query("gradient");
	const noBackground = c.req.query("no-background") === "true";
	const url = c.req.query("url");
	const props = c.req.query("props");
	const namemc = c.req.query("namemc") === "true";
	const cacheKey = c.req.url;
	const imageFormat: ImageFormat = format === "jpg" ? "jpeg" : format as ImageFormat;
	const contentType = `image/${imageFormat}`;
	const cachedImage = responseCache.get(cacheKey);
	if (cachedImage) {
		return c.body(toArrayBuffer(cachedImage), 200, {
			"Content-Type": contentType,
			"Cache-Control": cacheControl,
		});
	}

	const canvas = new PixelCanvas(300, 300);
	const context = canvas.getContext("2d");
	context.scale(16, 16);
	context.imageSmoothingEnabled = false;

	if (!noBackground) {
		changeGradient(context, gradient ? gradient.split("-").map((color) => `#${color}`) : []);
	}

	try {
		await generatePfp(url || username, canvas, {
			pfpType,
			backdrop: noBackdrop ? "false" : "true",
			overlay,
			props,
			url: Boolean(url),
			namemc,
			flip,
		}, (path) => loadRendererAsset(c.env, path));
	} catch (error) {
		console.log(error);
	}

	const imageBytes = encodeImage(canvas, imageFormat);
	responseCache.set(cacheKey, imageBytes);
	return c.body(toArrayBuffer(imageBytes), 200, {
		"Content-Type": contentType,
		"Cache-Control": cacheControl,
	});
});

export default routes;