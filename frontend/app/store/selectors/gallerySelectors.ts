import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../store';
import type { GalleryImage } from '~/types/galleryTypes';

/**
 * 1. Base selector: grab the entire `gallery` slice from the Redux store.
 */
const selectGalleryState = (state: RootState) => state.gallery;

/**
 * 2. Selector to return the list of images (GalleryImage[]) from the `gallery` slice.
 */
export const selectAllImages = createSelector(selectGalleryState, (galleryState) => galleryState.images as GalleryImage[]);

/**
 * 3. Selector to return the loading flag (boolean).
 */
export const selectGalleryLoading = createSelector(selectGalleryState, (galleryState) => galleryState.loading);

/**
 * 4. Selector to return any error message (string | null).
 */
export const selectGalleryError = createSelector(selectGalleryState, (galleryState) => galleryState.error);
