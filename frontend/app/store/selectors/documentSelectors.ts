import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../store';

export const selectDocumentState = (state: RootState) => state.document;

/** export const selectVar = createSelector(selectDocumentState, (appState) => appState.var); */
