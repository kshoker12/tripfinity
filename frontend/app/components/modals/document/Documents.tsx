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

// Check if we're running on the client side
const isClient = typeof window !== 'undefined' && typeof document !== 'undefined';

interface DocumentsViewProps {
	view: ViewType;
}

function Documents({ view }: DocumentsViewProps) {
	const dispatch = useAppDispatch();
	const activeUserId = useAppSelector(selectUserProfile)!._id;
	
	const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

	const handleSaveDocument = (document: Partial<VaultDocument>) => {
		// DocumentPreview already has all required properties from the dialog
		if (view === ViewType.Personal) {
			dispatch(initPersonalDocument(document));
		} else {
			dispatch(initSharedDocument(document));
		}
	};

	const documents = useAppSelector(selectDocuments);

	return (
		<>
			<h1 className="font-sans font-bold">Documents</h1>
			<div className="flex flex-wrap w-full h-full gap-9 justify-start panel-shadow rounded-xl p-4 overflow-y-scroll">
				{/** TODO: Change document size dynamically */}
				{documents.map(
					(document) => ((view === document.kind && document.kind === ViewType.Personal && activeUserId === document.user_id) || (document.kind === ViewType.Shared && view === document.kind)) && (
					<DocumentPreview key={document._id} view={view} document={document} />
				))}

				{/*Add new document button*/}
				<button onClick={() => setIsAddDialogOpen(true)} className="flex-column w-[150px] h-[200px] min-h-[100px] bg-sage/80 rounded-xl hover:bg-sage cursor-pointer items-center justify-center">
					<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white">
						<line x1="12" y1="5" x2="12" y2="19"></line>
						<line x1="5" y1="12" x2="19" y2="12"></line>
					</svg>
				</button>
			</div>

			<AddDocumentDialog open={isAddDialogOpen} onClose={() => setIsAddDialogOpen(false)} onSave={handleSaveDocument} view={view} />
		</>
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
		// For images, calculate actual aspect ratio
		if (document.type.startsWith('image/')) {
			// Only run on client side
			if (typeof window !== 'undefined') {
				const img = new Image();
				img.onload = () => {
					setAspectRatio(img.width / img.height);
				};
				img.src = document.url;
			}
		}
		// For PDFs, generate a thumbnail only on client side
		else if (document.type === 'application/pdf' && typeof window !== 'undefined') {
			setPdfLoading(true);
			setPdfError(false);
			
			// Add a slight delay to ensure the DOM is fully rendered
			const timeoutId = setTimeout(() => {
				// Use requestAnimationFrame to ensure we're in a browser context
				window.requestAnimationFrame(() => {
					generatePdfThumbnail(document.url, 0.5)
						.then(thumbnail => {
							if (thumbnail !== DEFAULT_PDF_ICON) {
								setPdfThumbnail(thumbnail);
								// Use a default aspect ratio for PDF thumbnails (letter size: 8.5x11)
								setAspectRatio(8.5/11);
							} else {
								// If we got the default icon, it means generation failed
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
			}, 100); // Small delay to ensure DOM is ready
			
			// Clean up timeout if component unmounts
			return () => clearTimeout(timeoutId);
		}
	}, [document.url, document.type]);

	// Calculate dimensions maintaining aspect ratio
	const baseWidth = 200; // Base width for the container
	const width = baseWidth;
	const height = baseWidth / aspectRatio;

	const renderPreview = () => {
		if (document.type.startsWith('image/')) {
			return <img src={document.url} alt={document.name} className="w-full h-full object-cover rounded-t-xl" />;
		} else if (document.type === 'application/pdf') {
			if (pdfLoading) {
				return (
					<div className="w-full h-full flex items-center justify-center bg-gray-100 rounded-t-xl">
						<div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-sage"></div>
					</div>
				);
			} else if (pdfThumbnail) {
				return (
					<div className="w-full h-full bg-white rounded-t-xl flex items-center justify-center overflow-hidden">
						<img 
							src={pdfThumbnail} 
							alt={`${document.name} preview`} 
							className="w-full h-full object-contain" 
							onError={(e) => {
								// If image fails to load, show fallback icon
								setPdfError(true);
								setPdfThumbnail(null);
							}}
						/>
					</div>
				);
			} else {
				return (
					<div className="w-full h-full flex flex-col items-center justify-center bg-white rounded-t-xl p-2">
						<img src={DEFAULT_PDF_ICON} alt="PDF" className="w-12 h-12 mb-2" />
						<p className="text-xs text-gray-600 text-center">PDF Document</p>
					</div>
				);
			}
		}

		return (
			<div className="w-full h-full flex items-center justify-center bg-gray-100 rounded-t-xl">
				<svg className="w-12 h-12 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
					<path d="M4 18h12V6h-4V2H4v16zm0-18h8l6 6v14H2V0h2z" />
				</svg>
			</div>
		);
	};

	return (
		<>
			<div
				ref={containerRef}
				className="relative group flex-column bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow cursor-pointer"
				style={{
					width: `${width}px`,
					height: `${height + 40}px`, // Add 40px for the name container
				}}
				onClick={() => setIsLightboxOpen(true)}
			>
				<DeleteButton docID={document._id} view={view} />
				<div
					className="flex-1 overflow-hidden"
					style={{
						height: `${height}px`,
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
		e.stopPropagation(); // Prevent lightbox from opening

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
				className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white opacity-0
								 group-hover:opacity-100 transition-opacity duration-200 ease-in-out
								 flex items-center justify-center shadow-md hover:bg-gray-400"
			>
				<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="red" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
					<line x1="18" y1="6" x2="6" y2="18"></line>
					<line x1="6" y1="6" x2="18" y2="18"></line>
				</svg>
			</button>
		</>
	);
}

export default Documents;
