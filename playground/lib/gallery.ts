/** Type of the drag data of an image dragged out of the gallery, its value is the path of the image in /public */
export const GALLERY_DRAG_TYPE = 'application/x-playground-gallery';

/** Type of the drag data with the `target` of the tab the image comes from, if it has one */
export const GALLERY_TARGET_TYPE = 'application/x-playground-gallery-target';

/**
 * Type of empty drag data that carries the `target` in its name. The data can be read only when the image is dropped,
 * the types also while it's dragged over the page, e.g. for highlighting where it would land.
 */
export const galleryTargetDragType = (target: string): string => `${GALLERY_TARGET_TYPE}-${target}`;

/** Loads the image of the gallery as a file, like the one the user would have picked */
export const galleryFile = async (url: string): Promise<File | null> => {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            return null;
        }
        const blob = await response.blob();
        return new File([blob], url.split('/').pop() ?? 'image.png', {type: blob.type});
    } catch {
        return null;
    }
};
