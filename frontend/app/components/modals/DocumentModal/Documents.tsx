import React, {useEffect, useRef, useState} from 'react';
import type {ViewType} from "~/components/modals/DocumentModal/DocumentModal";
import {useAppDispatch, useAppSelector} from "~/store/hooks";
import {selectPersonalDocuments, selectSharedDocuments} from "~/store/selectors/documentSelectors";
import type {VaultDocument} from "~/types/documentTypes";
import AddDocumentDialog from "~/components/modals/DocumentModal/AddDocumentDialog";
import {
	addPersonalDocument,
	addSharedDocument,
	removePersonalDocument,
	removeSharedDocument
} from "~/store/slices/documentSlice";
import {selectActiveUser} from "~/store/selectors/appSelectors";
import DocumentLightbox from "~/components/modals/DocumentModal/DocumentLightbox";

interface DocumentsViewProps {
	view: ViewType;
}

function Documents({view}: DocumentsViewProps) {
	const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
	const dispatch = useAppDispatch();

	const activeUser = useAppSelector(selectActiveUser);

	const handleSaveDocument = (document: VaultDocument) => {
		// Document already has all required properties from the dialog
		if (view) {
			dispatch(addPersonalDocument({
				userID: activeUser,
				document: document
			}));
		} else {
			dispatch(addSharedDocument(document));
		}
	};

	const documents = (view) ? useAppSelector(selectPersonalDocuments) : useAppSelector(selectSharedDocuments);

	return (
		<>
			<h1 className="font-sans font-bold">Documents</h1>
			<div className="flex flex-wrap w-full h-full gap-9 justify-start panel-shadow rounded-xl p-4 overflow-y-scroll">
				{/** TODO: Change document size dynamically */}
				{documents.map((document) => (
					<Document
						view={view}
						document={document}
					/>
				))}

				{/*Add new document button*/}
				<button
					onClick={() => setIsAddDialogOpen(true)}
					className="flex flex-col w-[150px] h-[200px] min-h-[100px] bg-sage/80 rounded-xl hover:bg-sage cursor-pointer items-center justify-center">
					<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white">
						<line x1="12" y1="5" x2="12" y2="19"></line>
						<line x1="5" y1="12" x2="19" y2="12"></line>
					</svg>
				</button>
			</div>

			<AddDocumentDialog
				open={isAddDialogOpen}
				onClose={() => setIsAddDialogOpen(false)}
				onSave={handleSaveDocument}
			/>
		</>
	);
}

interface DocumentProps {
	view: ViewType;
	document: VaultDocument;
}

function Document({ view, document }: DocumentProps) {
	// TODO render preview for PDF's
	const [aspectRatio, setAspectRatio] = useState(document.aspectRatio || 1);
	const [isLightboxOpen, setIsLightboxOpen] = useState(false);
	const containerRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		// For images, calculate actual aspect ratio
		if (document.type.startsWith('image/')) {
			const img = new Image();
			img.onload = () => {
				setAspectRatio(img.width / img.height);
			};
			img.src = document.url;
		}
	}, [document.url, document.type]);

	// Calculate dimensions maintaining aspect ratio
	const baseWidth = 200; // Base width for the container
	const width = baseWidth;
	const height = baseWidth / aspectRatio;

	const renderPreview = () => {
		if (document.type.startsWith('image/')) {
			return (
				<img
					src={document.url}
					alt={document.name}
					className="w-full h-full object-cover rounded-t-xl"
				/>
			);
		} else if (document.type === 'application/pdf') {
			return (
				<div className="w-full h-full flex items-center justify-center bg-gray-200 rounded-t-xl">
					<svg
						className="w-12 h-12 text-gray-500"
						fill="currentColor"
						viewBox="0 0 20 20"
					>
						<path d="M4 18h12V6h-4V2H4v16zm0-18h8l6 6v14H2V0h2z"/>
					</svg>
				</div>
			);
		}

		return (
			<div className="w-full h-full flex items-center justify-center bg-gray-200 rounded-t-xl">
				<svg
					className="w-12 h-12 text-gray-500"
					fill="currentColor"
					viewBox="0 0 20 20"
				>
					<path d="M4 18h12V6h-4V2H4v16zm0-18h8l6 6v14H2V0h2z"/>
				</svg>
			</div>
		);
	};

	return (
		<>
			<div
				ref={containerRef}
				className="relative group flex flex-col bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow cursor-pointer"
				style={{
					width: `${width}px`,
					height: `${height + 40}px`, // Add 40px for the name container
				}}
				onClick={() => setIsLightboxOpen(true)}
			>
				<DeleteButton docID={document.id} view={view}/>
				<div
					className="flex-1 overflow-hidden"
					style={{
						height: `${height}px`
					}}
				>
					{renderPreview()}
				</div>

				<div className="px-3 py-2 bg-sage/80 hover:bg-sage">
					<p className="text-sm text-white truncate" title={document.name}>
						{document.name}
					</p>
				</div>
			</div>

			{isLightboxOpen && (
				<DocumentLightbox
					document={document}
					onClose={() => setIsLightboxOpen(false)}
				/>
			)}
		</>
	);
}

interface DeleteButtonProps {
	view: ViewType;
	docID: string;
}

function DeleteButton({view, docID}: DeleteButtonProps) {
	const dispatch = useAppDispatch();
	const activeUser = useAppSelector(selectActiveUser);

	const handleDelete = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
		e.stopPropagation(); // Prevent lightbox from opening

		if (view) {
			dispatch(removePersonalDocument({
				userID: activeUser,
				docID: docID
			}));
		} else {
			dispatch(removeSharedDocument(docID));
		}
	};

	return <>
		<button
			onClick={handleDelete}
			className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white opacity-0
								 group-hover:opacity-100 transition-opacity duration-200 ease-in-out
								 flex items-center justify-center shadow-md hover:bg-gray-400"
		>
			<svg
				xmlns="http://www.w3.org/2000/svg"
				width="14"
				height="14"
				viewBox="0 0 24 24"
				fill="none"
				stroke="red"
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
			>
				<line x1="18" y1="6" x2="6" y2="18"></line>
				<line x1="6" y1="6" x2="18" y2="18"></line>
			</svg>
		</button>
		</>

}

export default Documents;
