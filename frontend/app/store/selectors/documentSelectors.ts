import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../store';
import {selectActiveUser} from "~/store/selectors/appSelectors";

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

export const selectSharedDocuments = createSelector(selectDocumentState, (documentState) => documentState.sharedDocuments);

export const selectPersonalDocuments = createSelector([selectDocumentState, selectActiveUser], (documentState, activeUser) => {
    const userDocumentStruct = documentState.personalDocuments.find(doc => doc.userID === activeUser);

    return userDocumentStruct ? userDocumentStruct.documents : [];
});

export const selectSharedCodes = createSelector(selectDocumentState, (documentState) => documentState.sharedCodes);

export const selectPersonalCodes = createSelector([selectDocumentState, selectActiveUser], (documentState, activeUser) => {
    console.log("Active user: " + activeUser);
    const userCodesStruct = documentState.personalCodes.find(code => code.userID === activeUser);
    console.log("User codes struct: " + userCodesStruct);
    return userCodesStruct ? userCodesStruct.codes : [];
});
/** export const selectVar = createSelector(selectDocumentState, (appState) => appState.var); */
