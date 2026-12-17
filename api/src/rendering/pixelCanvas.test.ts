import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PixelCanvas } from "./pixelCanvas";
import { ResponseCache } from "./responseCache";
import { flipHorizontal, shiftHorizontal } from "./imageTransforms";

describe("PixelContext", () => {
	it("drawImage crops a source rectangle and scales with nearest pixels", () => {
		const source = new PixelCanvas(2, 2);
		const sourceContext = source.getContext("2d");
		const imageData = sourceContext.createImageData(2, 2);
		imageData.data.set([
			255, 0, 0, 255, 0, 255, 0, 255,
			0, 0, 255, 255, 255, 255, 255, 255,
		]);
		sourceContext.putImageData(imageData, 0, 0);

		const output = new PixelCanvas(2, 2);
		output.getContext("2d").drawImage(source, 1, 0, 1, 2, 0, 0, 2, 2);

		assert.deepEqual([...output.pixels], [
			0, 255, 0, 255, 0, 255, 0, 255,
			255, 255, 255, 255, 255, 255, 255, 255,
		]);
	});

	it("composites source alpha and globalAlpha over the destination", () => {
		const output = new PixelCanvas(1, 1);
		const context = output.getContext("2d");
		context.fillStyle = "#0000ff";
		context.fillRect(0, 0, 1, 1);

		const overlay = new PixelCanvas(1, 1);
		overlay.getContext("2d").putImageData({
			width: 1,
			height: 1,
			data: new Uint8ClampedArray([255, 0, 0, 128]),
		}, 0, 0);
		context.globalAlpha = 0.5;
		context.drawImage(overlay, 0, 0);

		assert.deepEqual([...output.pixels], [64, 0, 191, 255]);
	});

	it("fills a linear gradient by interpolating its color stops", () => {
		const output = new PixelCanvas(1, 2);
		const context = output.getContext("2d");
		const gradient = context.createLinearGradient(0, 0, 0, 2);
		gradient.addColorStop(0, "#000000");
		gradient.addColorStop(1, "#ffffff");
		context.fillStyle = gradient;
		context.fillRect(0, 0, 1, 2);

		assert.deepEqual([...output.pixels], [64, 64, 64, 255, 191, 191, 191, 255]);
	});

	it("clips opaque fills at the canvas edge without wrapping into the next row", () => {
		const output = new PixelCanvas(2, 2);
		const context = output.getContext("2d");
		context.fillStyle = "#ff0000";
		context.fillRect(2, 0, 1, 1);

		assert.deepEqual([...output.pixels], new Array(16).fill(0));
	});

	it("copies image data in rows while clipping source and destination edges", () => {
		const output = new PixelCanvas(2, 2);
		const context = output.getContext("2d");
		context.putImageData({
			width: 2,
			height: 2,
			data: new Uint8ClampedArray([
				255, 0, 0, 255, 0, 255, 0, 255,
				0, 0, 255, 255, 255, 255, 255, 255,
			]),
		}, -1, 0);

		assert.deepEqual([...context.getImageData(-1, 0, 2, 2).data], [
			0, 0, 0, 0, 0, 255, 0, 255,
			0, 0, 0, 0, 255, 255, 255, 255,
		]);
	});
});

describe("flipHorizontal", () => {
	it("mirrors each row and preserves every RGBA pixel", () => {
		const image = new PixelCanvas(3, 2);
		image.pixels.set([
			1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
			13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24,
		]);

		flipHorizontal(image);

		assert.deepEqual([...image.pixels], [
			9, 10, 11, 12, 5, 6, 7, 8, 1, 2, 3, 4,
			21, 22, 23, 24, 17, 18, 19, 20, 13, 14, 15, 16,
		]);
	});

	it("leaves a one-pixel-wide image unchanged", () => {
		const image = new PixelCanvas(1, 1);
		image.pixels.set([1, 2, 3, 4]);

		flipHorizontal(image);

		assert.deepEqual([...image.pixels], [1, 2, 3, 4]);
	});

	it("shifts an off-center composition toward the canvas center", () => {
		const image = new PixelCanvas(6, 1);
		image.pixels.set([
			0, 0, 0, 0, 0, 0, 0, 0,
			10, 0, 0, 255, 20, 0, 0, 255, 30, 0, 0, 255,
			0, 0, 0, 0,
		]);

		shiftHorizontal(image, -1);

		assert.deepEqual([...image.pixels], [
			0, 0, 0, 0, 10, 0, 0, 255,
			20, 0, 0, 255, 30, 0, 0, 255, 0, 0, 0, 0, 0, 0, 0, 0,
		]);
	});

	it("extends edge pixels when shifting", () => {
		const image = new PixelCanvas(3, 1);
		image.pixels.set([1, 0, 0, 255, 2, 0, 0, 255, 3, 0, 0, 255]);

		shiftHorizontal(image, 1);

		assert.deepEqual([...image.pixels], [1, 0, 0, 255, 1, 0, 0, 255, 2, 0, 0, 255]);
	});
});

describe("ResponseCache", () => {
	it("expires entries after their TTL", () => {
		const cache = new ResponseCache(32, 1000);
		const bytes = new Uint8Array([1, 2, 3]);
		cache.set("image", bytes, 10);

		assert.equal(cache.get("image", 1009), bytes);
		assert.equal(cache.get("image", 1010), undefined);
	});

	it("evicts least recently used entries to stay within its byte limit", () => {
		const cache = new ResponseCache(6, 1000);
		cache.set("first", new Uint8Array([1, 1, 1]), 0);
		cache.set("second", new Uint8Array([2, 2]), 0);
		cache.get("first", 1);
		cache.set("third", new Uint8Array([3, 3, 3]), 1);

		assert.equal(cache.get("first", 2)?.[0], 1);
		assert.equal(cache.get("second", 2), undefined);
		assert.equal(cache.get("third", 2)?.[0], 3);
	});
});