/** Saves the canvas as a PNG file named `filename` (including `.png`) through the browser download. */
export const downloadPng = (canvas: HTMLCanvasElement, filename: string): Promise<void> =>
    new Promise((resolve, reject) => canvas.toBlob((blob) => {
        if (!blob) {
            reject(new Error('The canvas could not be encoded as PNG'));
            return;
        }
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
        URL.revokeObjectURL(url);
        resolve();
    }, 'image/png'));
