import type { WorkerBindings } from "../bindings";
import { decodeImage } from "../rendering/photonCodec";
import type { PixelImage } from "../rendering/pixelCanvas";

const maxAssetBytes = 4 * 1024 * 1024;
const assetCache = new Map<string, Promise<PixelImage>>();

export function loadRendererAsset(env: WorkerBindings, path: string): Promise<PixelImage> {
	const cached = assetCache.get(path);
	if (cached) return cached;

	const assetPromise = (async () => {
		const response = await env.ASSETS.fetch(`https://assets.local/assets/${path}`);
		if (!response.ok) throw new Error(`Missing renderer asset: ${path}`);
		const bytes = new Uint8Array(await response.arrayBuffer());
		if (bytes.byteLength > maxAssetBytes) throw new Error(`Renderer asset is too large: ${path}`);
		return decodeImage(bytes);
	})();
	assetCache.set(path, assetPromise);
	assetPromise.catch(() => assetCache.delete(path));
	return assetPromise;
}