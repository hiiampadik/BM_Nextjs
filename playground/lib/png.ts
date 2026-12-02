// CRC-32 of PNG chunks (the same as zlib's), table of the byte values computed once
const CRC_TABLE = Array.from({length: 256}, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) {
        c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    return c >>> 0;
});

const crc32 = (bytes: Uint8Array): number => {
    let crc = 0xffffffff;
    for (const byte of bytes) {
        crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
};

/** tEXt chunk with the keyword and the text, both Latin-1 – keep them ASCII */
const textChunk = (keyword: string, text: string): Uint8Array<ArrayBuffer> => {
    const data = new TextEncoder().encode(`${keyword}\0${text}`);
    const chunk = new Uint8Array(12 + data.length);
    const view = new DataView(chunk.buffer);
    view.setUint32(0, data.length);
    chunk.set(new TextEncoder().encode('tEXt'), 4);
    chunk.set(data, 8);
    view.setUint32(8 + data.length, crc32(chunk.subarray(4, 8 + data.length)));
    return chunk;
};

// The 8 bytes of the signature and the IHDR chunk (4 length + 4 type + 13 data + 4 CRC), text chunks go after it
const AFTER_IHDR = 8 + 25;

/**
 * Saves the canvas as a PNG file named `filename` (including `.png`) through the browser download.
 * `text` goes into the file as tEXt chunks, keyed by the PNG keywords like `Title`, `Software` or `Creation Time`.
 */
export const downloadPng = async (canvas: HTMLCanvasElement, filename: string, text: Readonly<Record<string, string>> = {}): Promise<void> => {
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) {
        throw new Error('The canvas could not be encoded as PNG');
    }
    const chunks = Object.entries(text).map(([keyword, value]) => textChunk(keyword, value));
    const url = URL.createObjectURL(new Blob([blob.slice(0, AFTER_IHDR), ...chunks, blob.slice(AFTER_IHDR)], {type: 'image/png'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
};
