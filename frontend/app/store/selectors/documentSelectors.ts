import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../store';

/**
 * Selector function to retrieve the `document` state slice from the root state.
 *
 * This function extracts the `document` property from the Redux store's `RootState`
 * to allow for specific usage within the application. Intended for use in components
 * or other parts of the application needing access to the state managed under `document`.
 *
 * @param {RootState} state - The root state of the Redux store.
 * @returns {*} The `document` state slice.
 */
export const selectDocumentState = (state: RootState) => state.document;

export const selectDocuments = createSelector(selectDocumentState, (documentState) => documentState.documents);

export const selectCodes = createSelector(selectDocumentState, (documentState) => documentState.codes);

export const selectDocumentsData = createSelector(selectDocumentState, (documentState) => documentState.documentsData);

export const selectDocumentDataById = (documentId: string) => createSelector(selectDocumentState, (documentState) => documentState.documentsData[documentId]);

/** export const selectVar = createSelector(selectDocumentState, (appState) => appState.var); */
