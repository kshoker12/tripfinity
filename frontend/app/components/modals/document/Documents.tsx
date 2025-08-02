import React, { useEffect, useRef, useState } from 'react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import {ViewType, type UploadedDocument, type DocumentMetadata } from '~/types/documentTypes';
import AddDocumentDialog from '~/components/modals/document/AddDocumentDialog';
import DocumentLightbox from '~/components/modals/document/DocumentLightbox';
import {selectDocuments, selectDocumentState, selectDocumentsData} from '~/store/selectors/documentSelectors';
import {
	deletePersonalDocument,
	deleteSharedDocument,
	fetchDocumentDisplayData,
	initPersonalDocument,
	initSharedDocument
} from '~/store/slices/documentSlice';
import { selectUserProfile } from '~/store/selectors/userSelector';
import { generatePdfThumbnail, DEFAULT_PDF_ICON } from '~/utils/pdfUtils';
import { FileText } from 'lucide-react';
import { registerSnackbarItems } from '~/store/slices/snackbarSlice';
import type { SnackbarItem } from '~/types/snackbarTypes';
import {setModalCloseButtonVisible} from "~/store/slices/modalUISlice";

// Browser environment check
const isClient = typeof window !== 'undefined' && typeof document !== 'undefined';

interface DocumentsViewProps {
	view: ViewType;
}

function Documents({ view }: DocumentsViewProps) {
	const dispatch = useAppDispatch();
	const activeUserId = useAppSelector(selectUserProfile)!._id;

	const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
	const [lightboxDocumentIndex, setLightboxDocumentIndex] = useState<number | null>(null);

	const handleSaveDocument = (document: UploadedDocument) => {
		// Save document based on view type
		if (view === ViewType.Personal) {
			dispatch(initPersonalDocument(document));
		} else {
			dispatch(initSharedDocument(document));
		}
	};

	const documents = useAppSelector(selectDocuments);
	const documentsData = useAppSelector(selectDocumentsData);

	// Filter documents for current view
	const filteredDocuments = documents.filter(
		(document) => 
			((view === document.kind && document.kind === ViewType.Personal && activeUserId === document.user_id) || 
			(document.kind === ViewType.Shared && view === document.kind))
	);

	const handleOpenLightbox = (documentId: string) => {
		const index = filteredDocuments.findIndex(doc => doc._id === documentId);
		if (index !== -1) {
			setLightboxDocumentIndex(index);
		}
	};

	const handleCloseLightbox = () => {
		setLightboxDocumentIndex(null);
	};

	const handleNavigateLightbox = (index: number) => {
		setLightboxDocumentIndex(index);
	};

	// Handle modal close button visibility
	useEffect(() => {
		dispatch(setModalCloseButtonVisible(!isAddDialogOpen && lightboxDocumentIndex === null));
	}, [lightboxDocumentIndex, isAddDialogOpen, dispatch]);

	useEffect(() => {
		//Figure out which documents are new
		console.log("new docs");
		const newDocuments = documents.filter(doc => !(doc.data_ref in documentsData));

		Promise.all(newDocuments.map((document => {
			dispatch(fetchDocumentDisplayData(document))
		})))
			.then(
				() => {
					console.log("done fetching data: ", documentsData);
				}
			);
	}, [dispatch, documents, documentsData])

	return (
		<div className="h-full flex flex-col">
			{/* Modern Header */}
			<div className="flex items-center justify-between mb-6">
				<div>
					<h1 className="font-bold text-xl sm:text-2xl lg:text-3xl text-gray-900 mb-1">Documents</h1>
					<p className="text-sm text-gray-600">Upload and manage your trip documents</p>
				</div>
			</div>
			
			{/* Documents Grid - Fixed height with scroll */}
			<div className="flex-1 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
				<div className="h-full overflow-y-auto p-3">
					<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-1">
						{/* Add new document button - moved to the front */}
						<button
							onClick={() => setIsAddDialogOpen(true)}
							className="flex items-center justify-center bg-gradient-to-br from-sage to-emerald-700 rounded-xl hover:from-sage/90 hover:to-emerald-700/90 transition-all duration-200 cursor-pointer w-full shadow-sm hover:shadow-md group"
							style={{ aspectRatio: '1/1.15' }}
						>
							<div className="flex flex-col items-center justify-center">
								<div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 bg-white/20 rounded-full flex items-center justify-center mb-3 group-hover:bg-white/30 transition-colors">
									<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white">
										<line x1="12" y1="5" x2="12" y2="19"></line>
										<line x1="5" y1="12" x2="19" y2="12"></line>
									</svg>
								</div>
								<p className="text-white text-sm font-semibold">Add Document</p>
							</div>
						</button>

						{filteredDocuments.map(
							(document) => (
								<DocumentPreview 
									key={document._id} 
									view={view} 
									metadata={document} 
									onOpenLightbox={handleOpenLightbox}
								/>
							)
						)}
					</div>
				</div>
			</div>

			<AddDocumentDialog open={isAddDialogOpen} onClose={() => setIsAddDialogOpen(false)} onSave={handleSaveDocument} view={view} />
			
			{/* Lightbox */}
			{lightboxDocumentIndex !== null && filteredDocuments[lightboxDocumentIndex] && (
				<DocumentLightbox 
					document={filteredDocuments[lightboxDocumentIndex]} 
					documents={filteredDocuments}
					currentIndex={lightboxDocumentIndex}
					onClose={handleCloseLightbox}
					onNavigate={handleNavigateLightbox}
				/>
			)}
		</div>
	);
}

interface DocumentPreviewProps {
	view: ViewType;
	metadata: DocumentMetadata;
	onOpenLightbox: (documentId: string) => void;
}

function DocumentPreview({ view, metadata, onOpenLightbox }: DocumentPreviewProps) {
	const [aspectRatio, setAspectRatio] = useState(metadata.aspectRatio || 1);
	const containerRef = useRef<HTMLDivElement>(null);
	const [pdfThumbnail, setPdfThumbnail] = useState<string | null>(null);
	const [pdfLoading, setPdfLoading] = useState<boolean>(false);
	const [pdfError, setPdfError] = useState<boolean>(false);
	const dispatch = useAppDispatch();

	const doc_data = useAppSelector(state => state.document.documentsData[metadata.data_ref] || null);

	useEffect(() => {
		// Handle image documents
		if (metadata.type.startsWith('image/')) {
			if (typeof window !== 'undefined') {
				const img = new Image();
				img.onload = () => {
					setAspectRatio(img.width / img.height);
				};
				img.src = doc_data ? doc_data.data : '';
			}
		}
		// Handle PDF documents
		else if (metadata.type === 'application/pdf' && typeof window !== 'undefined') {
			setPdfLoading(true);
			setPdfError(false);

			if (!doc_data) {
				return;
			}

			// Short delay to ensure DOM is ready
			const timeoutId = setTimeout(() => {
				window.requestAnimationFrame(() => {
					generatePdfThumbnail(doc_data.data!, 0.5)
						.then(thumbnail => {
							if (thumbnail !== DEFAULT_PDF_ICON) {
								setPdfThumbnail(thumbnail);
								// Use a default aspect ratio for PDF thumbnails (letter size: 8.5x11)
								setAspectRatio(8.5 / 11);
							} else {
								// Thumbnail generation failed
								setPdfError(true);
							}
						})
						.catch(error => {
							console.error('Failed to generate PDF thumbnail:', error);
							setPdfError(true);
						})
						.finally(() => {
							setPdfLoading(false);
						});
				});
			}, 100);

			// Clean up on unmount
			return () => clearTimeout(timeoutId);
		}
	}, [doc_data, metadata.type]);

	// Card sizing & proportions
	const cardAspectRatio = 1.15; // Card is taller than wide
	const previewRatio = 0.85;    // Preview takes up 85% of card height

	const renderPreview = () => {
		// Content wrapper with consistent styling
		const PreviewWrapper = ({ children, bgColor = "bg-white" }: { children: React.ReactNode, bgColor?: string }) => (
			<div className={`w-full h-full flex items-center justify-center ${bgColor} rounded-t-xl p-2`}>
				<div className="relative w-full h-full flex items-center justify-center overflow-hidden">
					{children}
				</div>
			</div>
		);

		if (metadata.type.startsWith('image/')) {
			return (
				<PreviewWrapper>
					<div className="relative w-full h-full flex items-center justify-center">
						<img
							src={doc_data ? doc_data.data : ''}
							alt={metadata.name}
							className="max-w-full max-h-full object-contain"
						/>
					</div>
				</PreviewWrapper>
			);
		} else if (metadata.type === 'application/pdf') {
			if (pdfLoading) {
				return (
					<PreviewWrapper bgColor="bg-gray-50">
						<div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-sage"></div>
					</PreviewWrapper>
				);
			} else if (pdfThumbnail) {
				return (
					<PreviewWrapper>
						<div className="relative w-full h-full flex items-center justify-center">
							<img
								src={pdfThumbnail}
								alt={`${metadata.name} preview`}
								className="max-w-full max-h-full object-contain"
								onError={() => {
									// Show fallback if image fails
									setPdfError(true);
									setPdfThumbnail(null);
								}}
							/>
						</div>
					</PreviewWrapper>
				);
			} else {
				return (
					<PreviewWrapper>
						<div className="flex flex-col items-center justify-center">
							<img src={DEFAULT_PDF_ICON} alt="PDF" className="w-20 h-20 mb-2" />
							<p className="text-sm text-gray-600 text-center font-medium">PDF Document</p>
						</div>
					</PreviewWrapper>
				);
			}
		} else if (metadata.type.includes('word') || metadata.type.includes('doc')) {
			// Word document preview
			return (
				<PreviewWrapper bgColor="bg-blue-50">
					<div className="flex flex-col items-center justify-center">
						<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="72" height="72" fill="#2B579A">
							<path d="M23 1v22H7c-1.103 0-2-.897-2-2V3c0-1.103.897-2 2-2h16zm-5.625 13.5H19v1.5h-1.625v1.5H15.75v-1.5h-1.625v-1.5h1.625v-1.5h1.625v1.5zM6 1v22H1V1h5z" />
						</svg>
						<p className="text-sm text-blue-600 text-center mt-3 font-medium">Word Document</p>
					</div>
				</PreviewWrapper>
			);
		}

		// Generic document fallback
		return (
			<PreviewWrapper bgColor="bg-gray-50">
				<div className="flex flex-col items-center justify-center">
					<FileText size={72} className="text-gray-500" />
					<p className="text-sm text-gray-600 text-center mt-3 font-medium">Document</p>
				</div>
			</PreviewWrapper>
		);
	};

	return (
		<>				<div
				ref={containerRef}
				className="relative group flex-column bg-white rounded-lg sm:rounded-xl shadow-lg overflow-hidden hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200 cursor-pointer w-full"
				style={{
					aspectRatio: `1/${cardAspectRatio}`,
					margin: '0', 
					padding: '0',
					borderWidth: '1px',
				}}
				onClick={() => onOpenLightbox(metadata._id)}
			>
				{/* Delete button */}
				<DeleteButton docID={metadata._id} view={view} />

				{/* Document preview area */}
				<div
					className="flex-1 overflow-hidden bg-gray-50 border-b border-gray-100"
					style={{
						height: `${previewRatio * 100}%`,
					}}
				>
					{renderPreview()}
				</div>

				{/* Document name */}
				<div className="px-2 sm:px-3 lg:px-4 py-1 sm:py-2 bg-sage/80 hover:bg-sage flex items-center">
					<p className="text-xs sm:text-sm lg:text-base text-white truncate font-medium" title={metadata.name}>
						{metadata.name}
					</p>
				</div>

				{/* Border overlay */}
				<div className="absolute inset-0 border border-gray-200 rounded-lg sm:rounded-xl pointer-events-none"></div>
			</div>
		</>
	);
}

interface DeleteButtonProps {
	view: ViewType;
	docID: string;
}

function DeleteButton({ view, docID }: DeleteButtonProps) {
	const dispatch = useAppDispatch();
	const documents = useAppSelector(selectDocuments);
	const documentToDelete = documents.find(doc => doc._id === docID);
	const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

	const handleDeleteClick = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
		e.stopPropagation(); // Don't open lightbox when deleting
		setShowDeleteConfirm(true);
	};

	const handleConfirmDelete = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
		e.stopPropagation();

		// Show success snackbar
		const successSnackbar: SnackbarItem = {
			id: '',
			type: 'success',
			title: 'Document Deleted',
			message: `"${documentToDelete?.name || 'Document'}" has been removed`,
			icon: '🗑️',
			timeout: 4
		};
		dispatch(registerSnackbarItems([successSnackbar]));

		if (view === ViewType.Personal) {
			dispatch(deletePersonalDocument(docID));
		} else {
			dispatch(deleteSharedDocument(docID));
		}
		setShowDeleteConfirm(false);
	};

	const handleCancelDelete = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
		e.stopPropagation();
		setShowDeleteConfirm(false);
	};

	return (
		<>
			{showDeleteConfirm ? (
				<div className="absolute top-1 sm:top-2 lg:top-3 right-1 sm:right-2 lg:right-3 flex items-center space-x-1 z-10">
					<button
						onClick={handleConfirmDelete}
						className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 rounded-full bg-red-600 text-white hover:bg-red-700 transition-colors flex items-center justify-center shadow-md"
						title="Confirm delete"
					>
						<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="sm:w-[14px] sm:h-[14px] lg:w-[16px] lg:h-[16px]">
							<polyline points="3,6 5,6 21,6"></polyline>
							<path d="M19,6v14a2,2 0 0,1 -2,2H7a2,2 0 0,1 -2,-2V6m3,0V4a2,2 0 0,1 2,-2h4a2,2 0 0,1 2,2v2"></path>
						</svg>
					</button>
					<button
						onClick={handleCancelDelete}
						className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 rounded-full bg-gray-300 text-gray-600 hover:bg-gray-400 transition-colors flex items-center justify-center shadow-md"
						title="Cancel delete"
					>
						<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="sm:w-[14px] sm:h-[14px] lg:w-[16px] lg:h-[16px]">
							<line x1="18" y1="6" x2="6" y2="18"></line>
							<line x1="6" y1="6" x2="18" y2="18"></line>
						</svg>
					</button>
				</div>
			) : (
				<button
					onClick={handleDeleteClick}
					className="absolute top-1 sm:top-2 lg:top-3 right-1 sm:right-2 lg:right-3 w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 rounded-full bg-white opacity-0
								 group-hover:opacity-100 transition-all duration-200 ease-in-out
								 flex items-center justify-center shadow-md hover:bg-red-50 z-10"
					aria-label="Delete document"
				>
					<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#E53E3E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="sm:w-[14px] sm:h-[14px] lg:w-[16px] lg:h-[16px]">
						<line x1="18" y1="6" x2="6" y2="18"></line>
						<line x1="6" y1="6" x2="18" y2="18"></line>
					</svg>
				</button>
			)}
		</>
	);
}

export default Documents;