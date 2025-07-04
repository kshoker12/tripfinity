import { addImages, fetchGalleryImages, removeImages } from "../slices/gallerySlice";
import type { SocketController } from "./controllers";

export default {
    initializations: [
        async (trip, socket, { dispatch }) => {
            dispatch(fetchGalleryImages());
        }
    ],
    listeners: {
        'gallery:images:deleted': (trip, socket, { dispatch }, imageIds) => {
            dispatch(removeImages(imageIds));
        },
        'gallery:images:added': (trip, socket, { dispatch }, galleryImages) => {
            dispatch(addImages(galleryImages));
        },
    }
} as SocketController;