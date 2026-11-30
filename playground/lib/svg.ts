/** Saves the SVG markup as a file named `filename` (including `.svg`) through the browser download. */
export const downloadSvg = (svg: string, filename: string): void => {
    const url = URL.createObjectURL(new Blob([svg], {type: 'image/svg+xml'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
};

/** Puts the SVG markup into the clipboard as text. Rejects when the browser refuses (no permission, insecure context). */
export const copySvg = (svg: string): Promise<void> => navigator.clipboard.writeText(svg);
