import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import socketManager from '~/lib/socket';
import type { GalleryState, GalleryImage } from '~/types/galleryTypes';

/** @description Gallery variables along with the reducer functions to modify them */
/** TODO: @Nariman */

// Initial State
const initialState: GalleryState = {
	images: [],
	loading: false,
	error: null,
};

export const initGalleryImages = createAsyncThunk<
	string,
	Partial<GalleryImage>[]
>('gallery/initGalleryImages', async (imagesData) => {
	return await socketManager.emitWithCallback('gallery:images:add', 120, imagesData);
});

export const deleteGalleryImages = createAsyncThunk<
	string,
	string[]
>('gallery/deleteGalleryImages', async (imageIds) => {
	return await socketManager.emitWithCallback('gallery:images:delete', 60, imageIds);
});

export const fetchGalleryImages = createAsyncThunk<
	GalleryImage[]
>('gallery/fetchGalleryImages', async () => {
	return await socketManager.emitWithCallback('gallery:images:get', 120);
});

// gallery slice
const gallerySlice = createSlice({
	name: 'gallery',
	initialState,
	reducers: {
		/**
		 * Add a single image to the gallery.
		 * action.payload is a GalleryImage object.
		 */
		addImages(state, action: PayloadAction<GalleryImage[]>) {
			state.images = [...state.images, ...action.payload];
			state.loading = false;
		},
		removeImages: (state, action: PayloadAction<string[]>) => {
			const imageIdSet = new Set(action.payload);
			state.images = state.images.filter(img => !imageIdSet.has(img._id));
			state.loading = false;
		},
	},
	extraReducers(builder) {
		builder
			.addCase(fetchGalleryImages.fulfilled, (state, action: PayloadAction<GalleryImage[]>) => {
				state.images = action.payload;
				state.loading = false;
			})
			.addCase(fetchGalleryImages.rejected, (state, {error}) => {
				state.loading = false;
				console.error(error.message ?? 'Unexpected error occurred');
				state.error = error.message ?? 'Unexpected error occurred';
				
			})
			.addCase(fetchGalleryImages.pending, (state) => {
				state.error = null;
				state.loading = true;
				state.images = [];
			})
		builder	
			.addCase(initGalleryImages.rejected, (state, {error}) => {
				state.loading = false;
				console.error(error.message ?? 'Unexpected error occurred');
				state.error = error.message ?? 'Unexpected error occurred';
				
			})
			.addCase(initGalleryImages.pending, (state) => {
				state.error = null;
				state.loading = true;
			})
		builder 
			.addCase(deleteGalleryImages.rejected, (state, {error}) => {
				state.loading = false;
				console.error(error.message ?? 'Unexpected error occurred');
				state.error = error.message ?? 'Unexpected error occurred';
				
			})
			.addCase(deleteGalleryImages.pending, (state) => {
				state.error = null;
				state.loading = true;
			})
	},
});

// 4) Export actions and reducer
export const { addImages, removeImages } = gallerySlice.actions;

export default gallerySlice.reducer;
