interface CacheEntry {
	bytes: Uint8Array;
	expiresAt: number;
}

export class ResponseCache {
	private readonly entries = new Map<string, CacheEntry>();
	private bytesInUse = 0;

	constructor(
		private readonly maxBytes: number,
		private readonly ttlMs: number,
		private readonly maxEntries = 256,
	) {}

	get(key: string, now = Date.now()): Uint8Array | undefined {
		const entry = this.entries.get(key);
		if (!entry) return undefined;
		if (entry.expiresAt <= now) {
			this.remove(key, entry);
			return undefined;
		}
		this.entries.delete(key);
		this.entries.set(key, entry);
		return entry.bytes;
	}

	set(key: string, bytes: Uint8Array, now = Date.now()) {
		if (bytes.byteLength > this.maxBytes || this.maxEntries < 1) return;

		const existing = this.entries.get(key);
		if (existing) this.remove(key, existing);

		while (
			this.entries.size >= this.maxEntries ||
			this.bytesInUse + bytes.byteLength > this.maxBytes
		) {
			const oldestKey = this.entries.keys().next().value;
			if (oldestKey === undefined) break;
			const oldest = this.entries.get(oldestKey);
			if (oldest) this.remove(oldestKey, oldest);
		}

		this.entries.set(key, { bytes, expiresAt: now + this.ttlMs });
		this.bytesInUse += bytes.byteLength;
	}

	private remove(key: string, entry: CacheEntry) {
		this.entries.delete(key);
		this.bytesInUse -= entry.bytes.byteLength;
	}
}