import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { GalleryState, GalleryImage } from '~/types/galleryTypes';

/** @description Gallery variables along with the reducer functions to modify them */
/** TODO: @Nariman */

const defaultImages: GalleryImage[] = [
  {
    id: '1',
    url: 'https://picsum.photos/id/17/367/267',
    title: 'Trail View'
  },
  {
    id: '2',
    url: 'https://picsum.photos/id/1015/800/600',
    title: 'Lake from mountain top'
  },
  {
    id: '3',
	  url: 'https://picsum.photos/id/28/367/267',
    title: 'River and Mountains'
  }
];

// Initial State
const initialState: GalleryState = {
	images: defaultImages,
	loading: false,
	error: null,
};

// gallery slice
const gallerySlice = createSlice({
	name: 'gallery',
	initialState,
	reducers: {
		/**
		 * Replace the entire images array (e.g., when fetching from a server).
		 * action.payload should be an array of GalleryImage.
		 */
		setImages(state, action: PayloadAction<GalleryImage[]>) {
			state.images = action.payload;
			state.error = null;
		},
		/**
		 * Add a single image to the gallery.
		 * action.payload is a GalleryImage object.
		 */
		addImage(state, action: PayloadAction<GalleryImage>) {
			state.images.push(action.payload);
			state.error = null;
		},
		/**
		 * Remove an image by its unique ID.
		 * action.payload is the ID (string) of the image to remove.
		 */
		removeImage(state, action: PayloadAction<string>) {
			state.images = state.images.filter((img) => img.id !== action.payload);
			state.error = null;
		},
		/**
		 * Toggle a loading spinner (e.g., while uploading or fetching).
		 */
		setLoading(state, action: PayloadAction<boolean>) {
			state.loading = action.payload;
		},
		/**
		 * Record an error message (or clear it if payload is null).
		 */
		setError(state, action: PayloadAction<string | null>) {
			state.error = action.payload;
			if (action.payload) {
				state.loading = false; // automatically stop loading on error
			}
		},
	},
});

// 4) Export actions and reducer
export const { setImages, addImage, removeImage, setLoading, setError } = gallerySlice.actions;

export default gallerySlice.reducer;
