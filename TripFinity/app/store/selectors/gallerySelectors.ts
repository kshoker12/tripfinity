import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../store';

export const selectGalleryState = (state: RootState) => state.gallery;

/** export const selectVar = createSelector(selectGalleryState, (appState) => appState.var); */
