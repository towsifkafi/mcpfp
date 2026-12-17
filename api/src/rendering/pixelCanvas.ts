export interface PixelImage {
	width: number;
	height: number;
	pixels: Uint8ClampedArray;
}

export interface PixelImageData {
	width: number;
	height: number;
	data: Uint8ClampedArray;
}

interface ColorStop {
	offset: number;
	color: [number, number, number, number];
}

export class PixelGradient {
	readonly stops: ColorStop[] = [];

	constructor(
		readonly x0: number,
		readonly y0: number,
		readonly x1: number,
		readonly y1: number,
	) {}

	addColorStop(offset: number, color: string) {
		if (offset < 0 || offset > 1 || !Number.isFinite(offset)) {
			throw new RangeError("Gradient stop offset must be between 0 and 1");
		}
		this.stops.push({ offset, color: parseColor(color) });
		this.stops.sort((left, right) => left.offset - right.offset);
	}

	colorAt(x: number, y: number): [number, number, number, number] {
		if (!this.stops.length) return [0, 0, 0, 0];
		const dx = this.x1 - this.x0;
		const dy = this.y1 - this.y0;
		const length = dx * dx + dy * dy;
		const amount = length === 0
			? 0
			: Math.max(0, Math.min(1, ((x - this.x0) * dx + (y - this.y0) * dy) / length));
		const rightIndex = this.stops.findIndex((stop) => stop.offset >= amount);
		if (rightIndex < 0) return this.stops[this.stops.length - 1].color;
		if (rightIndex === 0) return this.stops[0].color;
		const left = this.stops[rightIndex - 1];
		const right = this.stops[rightIndex];
		const ratio = (amount - left.offset) / (right.offset - left.offset || 1);
		return left.color.map((channel, index) =>
			Math.round(channel + (right.color[index] - channel) * ratio),
		) as [number, number, number, number];
	}
}

export class PixelCanvas implements PixelImage {
	readonly pixels: Uint8ClampedArray;
	private readonly context: PixelContext;

	constructor(readonly width: number, readonly height: number) {
		this.pixels = new Uint8ClampedArray(width * height * 4);
		this.context = new PixelContext(this);
	}

	getContext(type: "2d"): PixelContext {
		if (type !== "2d") throw new Error(`Unsupported context type: ${type}`);
		return this.context;
	}
}

export class PixelContext {
	globalAlpha = 1;
	imageSmoothingEnabled = false;
	fillStyle: string | PixelGradient = "#000000";
	private scaleX = 1;
	private scaleY = 1;

	constructor(private readonly surface: PixelCanvas) {}

	scale(x: number, y: number) {
		this.scaleX *= x;
		this.scaleY *= y;
	}

	resetTransform() {
		this.scaleX = 1;
		this.scaleY = 1;
	}

	createLinearGradient(x0: number, y0: number, x1: number, y1: number) {
		return new PixelGradient(x0, y0, x1, y1);
	}

	createImageData(width: number, height: number): PixelImageData {
		return { width, height, data: new Uint8ClampedArray(width * height * 4) };
	}

	getImageData(x: number, y: number, width: number, height: number): PixelImageData {
		const imageData = this.createImageData(width, height);
		for (let row = 0; row < height; row++) {
			const sourceY = y + row;
			if (sourceY < 0 || sourceY >= this.surface.height) continue;
			const sourceStartX = Math.max(0, -x);
			const sourceEndX = Math.min(width, this.surface.width - x);
			if (sourceStartX >= sourceEndX) continue;
			const sourceIndex = (sourceY * this.surface.width + x + sourceStartX) * 4;
			const targetIndex = (row * width + sourceStartX) * 4;
			imageData.data.set(
				this.surface.pixels.subarray(sourceIndex, sourceIndex + (sourceEndX - sourceStartX) * 4),
				targetIndex,
			);
		}
		return imageData;
	}

	putImageData(imageData: PixelImageData, x: number, y: number) {
		const sourceStartX = Math.max(0, -x);
		const sourceEndX = Math.min(imageData.width, this.surface.width - x);
		if (sourceStartX >= sourceEndX) return;
		for (let row = 0; row < imageData.height; row++) {
			const targetY = y + row;
			if (targetY < 0 || targetY >= this.surface.height) continue;
			const sourceIndex = (row * imageData.width + sourceStartX) * 4;
			const targetIndex = (targetY * this.surface.width + x + sourceStartX) * 4;
			this.surface.pixels.set(
				imageData.data.subarray(sourceIndex, sourceIndex + (sourceEndX - sourceStartX) * 4),
				targetIndex,
			);
		}
	}

	fillRect(x: number, y: number, width: number, height: number) {
		const left = Math.max(0, Math.floor(x * this.scaleX));
		const top = Math.max(0, Math.floor(y * this.scaleY));
		const right = Math.min(this.surface.width, Math.ceil((x + width) * this.scaleX));
		const bottom = Math.min(this.surface.height, Math.ceil((y + height) * this.scaleY));
		const fillStyle = this.fillStyle;
		const solidColor = fillStyle instanceof PixelGradient ? undefined : parseColor(fillStyle);
		const opacity = Math.max(0, Math.min(1, this.globalAlpha));
		if (right <= left || bottom <= top) return;
		if (
			fillStyle instanceof PixelGradient &&
			fillStyle.x0 === fillStyle.x1 &&
			opacity === 1 &&
			fillStyle.stops.every((stop) => stop.color[3] === 255)
		) {
			const rowPixels = new Uint8ClampedArray((right - left) * 4);
			for (let targetY = top; targetY < bottom; targetY++) {
				const color = fillStyle.colorAt((left + 0.5) / this.scaleX, (targetY + 0.5) / this.scaleY);
				rowPixels[0] = color[0];
				rowPixels[1] = color[1];
				rowPixels[2] = color[2];
				rowPixels[3] = 255;
				let populated = 4;
				while (populated < rowPixels.length) {
					const count = Math.min(populated, rowPixels.length - populated);
					rowPixels.copyWithin(populated, 0, count);
					populated += count;
				}
				this.surface.pixels.set(rowPixels, (targetY * this.surface.width + left) * 4);
			}
			return;
		}
		for (let targetY = top; targetY < bottom; targetY++) {
			const rowColor = fillStyle instanceof PixelGradient && fillStyle.x0 === fillStyle.x1
				? fillStyle.colorAt((left + 0.5) / this.scaleX, (targetY + 0.5) / this.scaleY)
				: undefined;
			for (let targetX = left; targetX < right; targetX++) {
				const color = rowColor || (fillStyle instanceof PixelGradient
					? fillStyle.colorAt((targetX + 0.5) / this.scaleX, (targetY + 0.5) / this.scaleY)
					: solidColor!);
				const index = (targetY * this.surface.width + targetX) * 4;
				if (color[3] === 255 && opacity === 1) {
					this.surface.pixels[index] = color[0];
					this.surface.pixels[index + 1] = color[1];
					this.surface.pixels[index + 2] = color[2];
					this.surface.pixels[index + 3] = 255;
				} else {
					this.blendPixel(targetX, targetY, color[0], color[1], color[2], color[3], opacity);
				}
			}
		}
	}

	drawImage(image: PixelImage | PixelCanvas, ...args: number[]) {
		const sourcePixels = image.pixels;
		let sourceX = 0;
		let sourceY = 0;
		let sourceWidth = image.width;
		let sourceHeight = image.height;
		let targetX: number;
		let targetY: number;
		let targetWidth: number;
		let targetHeight: number;

		if (args.length === 2) {
			[targetX, targetY] = args;
			targetWidth = image.width;
			targetHeight = image.height;
		} else if (args.length === 4) {
			[targetX, targetY, targetWidth, targetHeight] = args;
		} else if (args.length === 8) {
			[sourceX, sourceY, sourceWidth, sourceHeight, targetX, targetY, targetWidth, targetHeight] = args;
		} else {
			throw new TypeError("drawImage expects 2, 4, or 8 numeric arguments");
		}

		const left = Math.floor(targetX * this.scaleX);
		const top = Math.floor(targetY * this.scaleY);
		const pixelWidth = Math.max(0, Math.ceil(targetWidth * this.scaleX));
		const pixelHeight = Math.max(0, Math.ceil(targetHeight * this.scaleY));
		const opacity = Math.max(0, Math.min(1, this.globalAlpha));
		const sourceColumns = new Int32Array(pixelWidth);
		for (let column = 0; column < pixelWidth; column++) {
			sourceColumns[column] = Math.floor(sourceX + ((column + 0.5) / pixelWidth) * sourceWidth);
		}
		for (let row = 0; row < pixelHeight; row++) {
			const sourceRow = Math.floor(sourceY + ((row + 0.5) / pixelHeight) * sourceHeight);
			if (sourceRow < 0 || sourceRow >= image.height) continue;
			for (let column = 0; column < pixelWidth; column++) {
				const sourceColumn = sourceColumns[column];
				if (sourceColumn < 0 || sourceColumn >= image.width) continue;
				const sourceIndex = (sourceRow * image.width + sourceColumn) * 4;
				const targetPixelX = left + column;
				const targetPixelY = top + row;
				if (targetPixelX < 0 || targetPixelX >= this.surface.width || targetPixelY < 0 || targetPixelY >= this.surface.height) continue;
				const red = sourcePixels[sourceIndex];
				const green = sourcePixels[sourceIndex + 1];
				const blue = sourcePixels[sourceIndex + 2];
				const alpha = sourcePixels[sourceIndex + 3];
				const targetIndex = (targetPixelY * this.surface.width + targetPixelX) * 4;
				if (alpha === 255 && opacity === 1) {
					this.surface.pixels[targetIndex] = red;
					this.surface.pixels[targetIndex + 1] = green;
					this.surface.pixels[targetIndex + 2] = blue;
					this.surface.pixels[targetIndex + 3] = 255;
				} else {
				this.blendPixel(targetPixelX, targetPixelY, red, green, blue, alpha, opacity);
				}
			}
		}
	}

	private blendPixel(x: number, y: number, red: number, green: number, blue: number, alpha: number, opacity: number) {
		if (x < 0 || x >= this.surface.width || y < 0 || y >= this.surface.height) return;
		const sourceAlpha = (alpha / 255) * opacity;
		if (sourceAlpha === 0) return;
		const index = (y * this.surface.width + x) * 4;
		const destinationAlpha = this.surface.pixels[index + 3] / 255;
		const outputAlpha = sourceAlpha + destinationAlpha * (1 - sourceAlpha);
		const destinationWeight = destinationAlpha * (1 - sourceAlpha);
		this.surface.pixels[index] = Math.round((red * sourceAlpha + this.surface.pixels[index] * destinationWeight) / outputAlpha);
		this.surface.pixels[index + 1] = Math.round((green * sourceAlpha + this.surface.pixels[index + 1] * destinationWeight) / outputAlpha);
		this.surface.pixels[index + 2] = Math.round((blue * sourceAlpha + this.surface.pixels[index + 2] * destinationWeight) / outputAlpha);
		this.surface.pixels[index + 3] = Math.round(outputAlpha * 255);
	}
}

function parseColor(value: string): [number, number, number, number] {
	const match = /^#([\da-f]{3,8})$/i.exec(value);
	if (!match) throw new TypeError(`Unsupported color value: ${value}`);
	let hex = match[1];
	if (hex.length === 3 || hex.length === 4) hex = [...hex].map((part) => part + part).join("");
	if (hex.length !== 6 && hex.length !== 8) throw new TypeError(`Unsupported color value: ${value}`);
	return [
		Number.parseInt(hex.slice(0, 2), 16),
		Number.parseInt(hex.slice(2, 4), 16),
		Number.parseInt(hex.slice(4, 6), 16),
		hex.length === 8 ? Number.parseInt(hex.slice(6, 8), 16) : 255,
	];
}