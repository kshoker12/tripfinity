import { addCode, addDocument, fetchDocumentDrawerMetadata, removeCode, removeDocument } from "../slices/documentSlice";
import type { SocketController } from "./controllers";

export default {
    initializations: [
        async (trip, socket, { dispatch }) => {
            dispatch(fetchDocumentDrawerMetadata());
        }
    ],
    listeners: {
        'document:added': (trip, socket, { dispatch }, document) => {
            dispatch(addDocument(document));
        },
        'document:code:added': (trip, socket, { dispatch }, code) => {
            dispatch(addCode(code));
        },
        'document:deleted': (trip, socket, { dispatch }, documentId) => {
            dispatch(removeDocument(documentId));
        },
        'document:code:deleted': (trip, socket, { dispatch }, codeId) => {
            dispatch(removeCode(codeId));
        },
    }
} as SocketController;