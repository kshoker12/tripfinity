import {createSlice, type PayloadAction} from "@reduxjs/toolkit";
import type {ModalUIState} from "~/types/modalUITypes";
import type {WritableDraft} from "immer";

const initialState = {
    closeButtonVisible: true,
}

/**
 * ModalUI Slice
 *
 * Currently only used to store whether the close button should be visible or not
 */
const modalUISlice = createSlice({
    name: 'modalUI',
    initialState,
    reducers: {
        setModalCloseButtonVisible: (state: WritableDraft<ModalUIState>, action: PayloadAction<boolean>) => {
            state.closeButtonVisible = action.payload;
        }
    }
})

export const {setModalCloseButtonVisible} = modalUISlice.actions;

export default modalUISlice.reducer;