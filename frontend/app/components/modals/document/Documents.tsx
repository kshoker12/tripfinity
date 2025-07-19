import React, { useEffect, useRef, useState } from 'react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { ViewType, type VaultDocument } from '~/types/documentTypes';
import AddDocumentDialog from '~/components/modals/document/AddDocumentDialog';
import DocumentLightbox from '~/components/modals/document/DocumentLightbox';
import { selectDocuments } from '~/store/selectors/documentSelectors';
import { deletePersonalDocument, deleteSharedDocument, initPersonalDocument, initSharedDocument } from '~/store/slices/documentSlice';
import { selectUserProfile } from '~/store/selectors/userSelector';
import { generatePdfThumbnail, DEFAULT_PDF_ICON } from '~/utils/pdfUtils';
import { FileText } from 'lucide-react';

// Browser environment check
const isClient = typeof window !== 'undefined' && typeof document !== 'undefined';

interface DocumentsViewProps {
	view: ViewType;
}

function Documents({ view }: DocumentsViewProps) {
	const dispatch = useAppDispatch();
	const activeUserId = useAppSelector(selectUserProfile)!._id;

	const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

	const handleSaveDocument = (document: Partial<VaultDocument>) => {
		// Save document based on view type
		if (view === ViewType.Personal) {
			dispatch(initPersonalDocument(document));
		} else {
			dispatch(initSharedDocument(document));
		}
	};

	const documents = useAppSelector(selectDocuments);

	return (
		<div className="p-2 h-full flex flex-col">
			<h1 className="font-sans font-bold text-2xl mb-4">Documents</h1>
			<div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 auto-rows-auto gap-y-4 gap-x-1 place-items-center w-full flex-1 panel-shadow rounded-xl px-1 py-3 overflow-y-auto">
				{/* Document grid layout */}
				{documents.map(
					(document) => ((view === document.kind && document.kind === ViewType.Personal && activeUserId === document.user_id) || (document.kind === ViewType.Shared && view === document.kind)) && (
						<div key={document._id} className="flex justify-center p-0 w-full">
							<DocumentPreview view={view} document={document} />
						</div>
					)
				)}

				{/* "Add Document" button */}
				<div className="flex justify-center p-0 w-full">
					<button
						onClick={() => setIsAddDialogOpen(true)}
						className="flex items-center justify-center bg-sage/80 rounded-xl hover:bg-sage hover:shadow-xl transition-all cursor-pointer w-[180px] sm:w-[190px] md:w-[200px]"
						style={{ aspectRatio: '1/1.15', margin: '0', padding: '0' }}
					>
						<div className="flex flex-col items-center justify-center">
							<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white">
								<line x1="12" y1="5" x2="12" y2="19"></line>
								<line x1="5" y1="12" x2="19" y2="12"></line>
							</svg>
							<p className="text-white text-sm mt-2 font-medium">Add Document</p>
						</div>
					</button>
				</div>
			</div>

			<AddDocumentDialog open={isAddDialogOpen} onClose={() => setIsAddDialogOpen(false)} onSave={handleSaveDocument} view={view} />
		</div>
	);
}

interface DocumentPreviewProps {
	view: ViewType;
	document: VaultDocument;
}

function DocumentPreview({ view, document }: DocumentPreviewProps) {
	const [aspectRatio, setAspectRatio] = useState(document.aspectRatio || 1);
	const [isLightboxOpen, setIsLightboxOpen] = useState(false);
	const containerRef = useRef<HTMLDivElement>(null);
	const [pdfThumbnail, setPdfThumbnail] = useState<string | null>(null);
	const [pdfLoading, setPdfLoading] = useState<boolean>(false);
	const [pdfError, setPdfError] = useState<boolean>(false);

	useEffect(() => {
		// Handle image documents
		if (document.type.startsWith('image/')) {
			if (typeof window !== 'undefined') {
				const img = new Image();
				img.onload = () => {
					setAspectRatio(img.width / img.height);
				};
				img.src = document.url;
			}
		}
		// Handle PDF documents
		else if (document.type === 'application/pdf' && typeof window !== 'undefined') {
			setPdfLoading(true);
			setPdfError(false);

			// Short delay to ensure DOM is ready
			const timeoutId = setTimeout(() => {
				window.requestAnimationFrame(() => {
					generatePdfThumbnail(document.url, 0.5)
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
	}, [document.url, document.type]);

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

		if (document.type.startsWith('image/')) {
			return (
				<PreviewWrapper>
					<div className="relative w-full h-full flex items-center justify-center">
						<img
							src={document.url}
							alt={document.name}
							className="max-w-full max-h-full object-contain"
						/>
					</div>
				</PreviewWrapper>
			);
		} else if (document.type === 'application/pdf') {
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
								alt={`${document.name} preview`}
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
		} else if (document.type.includes('word') || document.type.includes('doc')) {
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
				className="relative group flex-column bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200 cursor-pointer w-[180px] sm:w-[190px] md:w-[200px]"
				style={{
					aspectRatio: `1/${cardAspectRatio}`,
					margin: '0', 
					padding: '0',
					borderWidth: '1px',
				}}
				onClick={() => setIsLightboxOpen(true)}
			>
				{/* Delete button */}
				<DeleteButton docID={document._id} view={view} />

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
				<div className="px-4 py-2 bg-sage/80 hover:bg-sage flex items-center">
					<p className="text-sm text-white truncate font-medium" title={document.name}>
						{document.name}
					</p>
				</div>

				{/* Border overlay */}
				<div className="absolute inset-0 border border-gray-200 rounded-xl pointer-events-none"></div>
			</div>

			{isLightboxOpen && <DocumentLightbox document={document} onClose={() => setIsLightboxOpen(false)} />}
		</>
	);
}

interface DeleteButtonProps {
	view: ViewType;
	docID: string;
}

function DeleteButton({ view, docID }: DeleteButtonProps) {
	const dispatch = useAppDispatch();

	const handleDelete = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
		e.stopPropagation(); // Don't open lightbox when deleting

		if (view === ViewType.Personal) {
			dispatch(deletePersonalDocument(docID));
		} else {
			dispatch(deleteSharedDocument(docID));
		}
	};

	return (
		<>
			<button
				onClick={handleDelete}
				className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white opacity-0
								 group-hover:opacity-100 transition-all duration-200 ease-in-out
								 flex items-center justify-center shadow-md hover:bg-red-50 z-10"
				aria-label="Delete document"
			>
				<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#E53E3E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
					<line x1="18" y1="6" x2="6" y2="18"></line>
					<line x1="6" y1="6" x2="18" y2="18"></line>
				</svg>
			</button>
		</>
	);
}

export default Documents;