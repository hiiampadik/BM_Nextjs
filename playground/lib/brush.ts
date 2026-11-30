export type BrushShape = 'round' | 'square';

export interface Brush {
    readonly shape: BrushShape;
    /** Diameter in tiles */
    readonly size: number;
}

/** A brush is a single control value like `round-3` (shape and size in tiles). */
export const parseBrush = (value: string): Brush => {
    const [shape, size] = value.split('-');
    return {shape: shape === 'round' ? 'round' : 'square', size: Math.max(1, Math.round(Number(size)) || 1)};
};

export const formatBrush = ({shape, size}: Brush): string => `${shape}-${size}`;

/**
 * Tiles the brush covers, as offsets from the tile under the pointer (which is the center for an odd size).
 * The round brush is the ellipse inscribed in the size × size block of tiles, so with non-square tiles
 * it is an ellipse on the screen too. A tile belongs to it when its center is closer than `size / 2 - 0.25`
 * tiles to the middle of the block, which gives 3 → a plus, 5 → a rounded blob instead of the full square.
 */
export const brushOffsets = ({shape, size}: Brush): { dx: number, dy: number }[] => {
    const start = Math.floor((size - 1) / 2);
    const offsets: { dx: number, dy: number }[] = [];
    for (let row = 0; row < size; row++) {
        for (let column = 0; column < size; column++) {
            const distance = Math.hypot(column + 0.5 - size / 2, row + 0.5 - size / 2);
            if (shape === 'square' || distance <= size / 2 - 0.25) {
                offsets.push({dx: column - start, dy: row - start});
            }
        }
    }
    return offsets;
};
