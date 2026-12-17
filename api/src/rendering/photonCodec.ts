import { PhotonImage } from "@cf-wasm/photon/workerd";
import { BitDepth, ColorType, Compression, encode as encodePng, FilterType } from "@cf-wasm/png/workerd";
import type { PixelImage } from "./pixelCanvas";

export type ImageFormat = "png" | "jpeg" | "webp";

const maxImageDimension = 1024;

export function decodeImage(bytes: Uint8Array): PixelImage {
	const image = PhotonImage.new_from_byteslice(bytes);
	try {
		const width = image.get_width();
		const height = image.get_height();
		if (width < 1 || height < 1 || width > maxImageDimension || height > maxImageDimension) {
			throw new RangeError("Image dimensions are outside the supported range");
		}
		return {
			width,
			height,
			pixels: new Uint8ClampedArray(image.get_raw_pixels()),
		};
	} finally {
		image.free();
	}
}

export function encodeImage(image: PixelImage, format: ImageFormat): Uint8Array {
	if (format === "png") {
		return encodePng(new Uint8Array(image.pixels), image.width, image.height, {
			color: ColorType.RGBA,
			depth: BitDepth.Eight,
			compression: Compression.Fast,
			filter: FilterType.NoFilter,
		});
	}

	const photonImage = new PhotonImage(new Uint8Array(image.pixels), image.width, image.height);
	try {
		if (format === "jpeg") return photonImage.get_bytes_jpeg(100);
		if (format === "webp") return photonImage.get_bytes_webp();
		return photonImage.get_bytes();
	} finally {
		photonImage.free();
	}
}