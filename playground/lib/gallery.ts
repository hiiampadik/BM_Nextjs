/** Type of the drag data of an image dragged out of the gallery, its value is the path of the image in /public */
export const GALLERY_DRAG_TYPE = 'application/x-playground-gallery';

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
