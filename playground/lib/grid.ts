/**
 * Tile size from the `tileSize` slider and the `tileRatio` choice.
 * At the ratio 1 the tile is a square. Below 1 the width shrinks to that fraction of `tileSize`,
 * above 1 the height shrinks by the same distance (`2 - ratio`), so 0.5 gives 1:2 and 1.5 gives 2:1.
 */
export const tileDimensions = (params: Readonly<Record<string, string>>): { tileWidth: number, tileHeight: number } => {
    const tileSize = Number(params.tileSize);
    const ratio = Number(params.tileRatio);
    return {
        tileWidth: tileSize * Math.min(ratio, 1),
        tileHeight: tileSize * Math.min(2 - ratio, 1),
    };
};
