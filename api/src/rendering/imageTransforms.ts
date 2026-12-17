import type { PixelImage } from "./pixelCanvas";

export function shiftHorizontal(image: PixelImage, offsetX: number): void {
	if (offsetX === 0) return;
	const sourcePixels = new Uint8ClampedArray(image.pixels);
	for (let y = 0; y < image.height; y++) {
		for (let x = 0; x < image.width; x++) {
			const sourceX = Math.max(0, Math.min(image.width - 1, x - offsetX));
			const sourceIndex = (y * image.width + sourceX) * 4;
			const targetIndex = (y * image.width + x) * 4;
			image.pixels[targetIndex] = sourcePixels[sourceIndex];
			image.pixels[targetIndex + 1] = sourcePixels[sourceIndex + 1];
			image.pixels[targetIndex + 2] = sourcePixels[sourceIndex + 2];
			image.pixels[targetIndex + 3] = sourcePixels[sourceIndex + 3];
		}
	}
}

export function flipHorizontal(image: PixelImage): void {
	const sourcePixels = new Uint8ClampedArray(image.pixels);
	for (let y = 0; y < image.height; y++) {
		for (let x = 0; x < image.width; x++) {
			const sourceX = image.width - x - 1;
			const sourceIndex = (y * image.width + sourceX) * 4;
			const targetIndex = (y * image.width + x) * 4;
			image.pixels[targetIndex] = sourcePixels[sourceIndex];
			image.pixels[targetIndex + 1] = sourcePixels[sourceIndex + 1];
			image.pixels[targetIndex + 2] = sourcePixels[sourceIndex + 2];
			image.pixels[targetIndex + 3] = sourcePixels[sourceIndex + 3];
		}
	}
}