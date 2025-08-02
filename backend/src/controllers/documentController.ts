import Code from '../models/DocumentDrawer/Code';
import Document, {DocumentFields} from '../models/DocumentDrawer/DocumentMetadata';
import type { SocketController } from './controllers';
import { Server as SocketIOServer, Socket } from 'socket.io';
import {checkBodyContainsElements, MissingRequiredFieldError} from "./auth/inputChecker";
import {UserTripRoomSessionInfo} from "../session";
import DocumentData from "../models/DocumentDrawer/DocumentData";
import { logActivityAdd, logActivityDelete } from '../utils/auditHelper';

const DOCUMENT_DATA_MAX_SIZE = 2 * 1024 * 1024; //2MB

const documentController: SocketController = {
	general: {},
	trip: {
		'documents:data:get': async (
			sessionInfo,
			io: SocketIOServer,
			socket: Socket,
			callback,
			userId
		) => {
			console.log("Received request for documents from: ", userId);
			try {
				console.log("searching for codes...");
				const codes = (await Code.find({ trip_id: sessionInfo.tripId })).filter((code) => {
					return (
						(code.type === 'personal' && String(code.user_id) === userId) ||
						code.type === 'shared'
					);
				});
				console.log("searching for documents...");
				const documents = (await Document.find({ trip_id: sessionInfo.tripId })).filter(
					(document) => {
						return (
							(document.kind === 'personal' && String(document.user_id) === userId) ||
							document.kind === 'shared'
						);
					}
				);
				console.log("sending back data: ");//, {codes, documents});
				callback!({ data: { codes, documents } });
			} catch (error: unknown) {
				console.error('❌ Error fetching codes/documents:', error);
				callback!({ error: `Failed to fetch: ${(error as Error).message}` });
			}
		},
		'document:code:add': async (
			sessionInfo,
			io: SocketIOServer,
			socket: Socket,
			callback,
			codeData
		) => {
			try {
				const code = await new Code(codeData).save();
				if (code.type === 'personal') {
					callback!({ data: code });
				} else {
					// Log audit for shared codes only
					await logActivityAdd(
						sessionInfo.tripId,
						sessionInfo.userId,
						'document',
						`code "${code.name || 'Untitled'}"`,
						{ codeId: code._id, codeName: code.name }
					);
					
					io.to(`trip-${sessionInfo.tripId}`).emit('document:code:added', code);
					callback!({ data: 'success' });
				}
			} catch (error: unknown) {
				console.error('❌ Error adding code:', error);
				callback!({ error: `Failed to add code: ${(error as Error).message}` });
			}
		},
		'document:code:delete': async (
			sessionInfo,
			io: SocketIOServer,
			socket: Socket,
			callback,
			{ codeId, type }
		) => {
			try {
				// Get code details before deletion for audit log (shared codes only)
				let codeDetails = null;
				if (type === 'shared') {
					codeDetails = await Code.findById(codeId);
				}
				
				await Code.findByIdAndDelete(codeId);
				if (type === 'personal') {
					callback!({ data: codeId });
				} else {
					// Log audit for shared codes only
					if (codeDetails) {
						await logActivityDelete(
							sessionInfo.tripId,
							sessionInfo.userId,
							'document',
							`code "${codeDetails.name || 'Untitled'}"`,
							{ codeId: codeDetails._id, codeName: codeDetails.name }
						);
					}
					
					io.to(`trip-${sessionInfo.tripId}`).emit('document:code:deleted', codeId);
					callback!({ data: 'success' });
				}
			} catch (err) {
				console.error('❌ Error deleting code:', err);
				callback!({ error: `Failed to delete code" ${(err as Error).message}` });
			}
		},
		'document:add': async (
			sessionInfo: UserTripRoomSessionInfo,
			io: SocketIOServer,
			socket: Socket,
			callback,
			uploadedDoc
		) => {
			let uploadedData: UploadedData;
			try {
				uploadedData = getDataFromUploadedDoc(uploadedDoc);
				uploadedData.user_id = sessionInfo.userId;
				uploadedData.trip_id = sessionInfo.tripId;

				if (uploadedData.size > DOCUMENT_DATA_MAX_SIZE)
					throw new Error('Document is larger than the maximum allowed size of ' + DOCUMENT_DATA_MAX_SIZE + ' bytes.');
				console.log("Document data received successfully!");
			} catch (err) {
				console.error('❌ Error reading document:', err);
				callback!({ error: `Failed to read document: ${(err as Error).message}` });
				return;
			}
			//Add data to storage
			let dataObj;
			try {
				dataObj = await new DocumentData({data: uploadedData.data}).save();
				console.log("Document data added successfully!");
			} catch (err) {
				console.error('❌ Error adding document data:', err);
				callback!({ error: `Failed to add document: ${(err as Error).message}` });
				return;
			}

			//Add metadata to storage
			let metadataObj;
			try {
				const docMetadata: DocumentFields = {
					trip_id: uploadedData.trip_id,
					user_id: uploadedData.user_id,
					name: uploadedData.name,
					size: uploadedData.size,
					type: uploadedData.type,
					kind: uploadedData.kind,
					data_ref: dataObj._id.toHexString(),
				};
				metadataObj = await new Document(docMetadata).save();
				console.log("Document metadata added successfully!");
			} catch (err) {
				console.error('❌ Error adding document:', err);
				await DocumentData.findByIdAndDelete(dataObj._id);
				callback!({ error: `Failed to add document: ${(err as Error).message}` });
				return;
			}
			console.log("Document added successfully!");

			if (uploadedData.kind === 'personal') {
				callback!({ data: metadataObj });
			} else {
				// Log audit for shared documents only
				await logActivityAdd(
					sessionInfo.tripId,
					sessionInfo.userId,
					'document',
					`document "${uploadedData.name}"`,
					{ documentId: metadataObj._id, fileName: uploadedData.name, fileType: uploadedData.type }
				);
				
				io.to(`trip-${sessionInfo.tripId}`).emit('document:added', metadataObj);
				callback!({ data: 'success' });
			}
		},
		'document:delete': async (
			sessionInfo,
			io: SocketIOServer,
			socket: Socket,
			callback,
			{ documentId, type }
		) => {
			try {
				const docMetadata = await Document.findById(documentId);
				if (!docMetadata) throw new Error('Document not found');

				await DocumentData.findByIdAndDelete(docMetadata.data_ref);
				await Document.findByIdAndDelete(documentId);

				if (type === 'personal') {
					callback!({ data: documentId });
				} else {
					// Log audit for shared documents only
					await logActivityDelete(
						sessionInfo.tripId,
						sessionInfo.userId,
						'document',
						`document "${docMetadata.name}"`,
						{ documentId: docMetadata._id, fileName: docMetadata.name, fileType: docMetadata.type }
					);
					
					io.to(`trip-${sessionInfo.tripId}`).emit('document:deleted', documentId);
					callback!({ data: 'success' });
				}
			} catch (err) {
				console.error('❌ Error deleting document:', err);
				callback!({ error: `Failed to delete document: ${(err as Error).message}` });
			}
		},
	},
};

interface UploadedData {
	trip_id: string;
	user_id: string;
	size: number;
	name: string;
	type: string;
	kind: "personal" | "shared";
	data: string;
}

/**
 * Gets the name, filetype, document kind, data, and size from an uploaded Document
 *
 * Note, trip_id and user_id are not set by this function. These should be set using the information
 * 	from the socket connection.
 *
 * @throws MissingRequiredFieldError if name, type, kind, or data are missing from upload
 * @param uploadedDoc
 */
function getDataFromUploadedDoc(uploadedDoc: any): UploadedData {
	const requiredFieldsPresent: boolean = checkBodyContainsElements(uploadedDoc, ["name", "type", "kind", "data"]);
	if (!requiredFieldsPresent) {
		throw new MissingRequiredFieldError();
	}
	const { name, type, kind, data } = uploadedDoc;
	const size = Buffer.byteLength(data, 'base64');
	return <UploadedData>{
		name,
		type,
		kind,
		data,
		size,
	};
}

export default documentController;
