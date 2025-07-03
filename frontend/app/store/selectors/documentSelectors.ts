import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../store';
import { selectActiveUserId } from '~/store/selectors/appSelectors';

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
/** export const selectVar = createSelector(selectDocumentState, (appState) => appState.var); */
