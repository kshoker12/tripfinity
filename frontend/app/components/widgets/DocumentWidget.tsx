import { FileText } from 'lucide-react';
import { motion } from 'motion/react';
import { useContext, useEffect, useState } from 'react';
import { DashboardContentContext } from "~/components/dashboard/contexts/DashboardContentContext";
import type { DashboardWidgetSize } from '~/components/dashboard/shared';
import type { DashboardWidgetProps } from '~/routes/Dashboard';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectDocuments, selectDocumentState } from '~/store/selectors/documentSelectors';
import {fetchDocumentDisplayData, fetchDocumentDrawerMetadata} from '~/store/slices/documentSlice';
import type { DocumentMetadata } from '~/types/documentTypes';
import { DEFAULT_PDF_ICON, generatePdfThumbnail } from '~/utils/pdfUtils';

export const documentPreviewSizes: DashboardWidgetSize[] = ['small', 'medium', 'large'];

// Simple spinner while loading
const DocumentLoadingState = () => (
	<div className="flex flex-col items-center justify-center size-full p-2 sm:p-4">
		<div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 lg:h-10 lg:w-10 border-t-2 border-b-2 border-blue-500 mb-1 sm:mb-2"></div>
		<p className="text-xs sm:text-sm lg:text-base text-gray-500">Loading documents...</p>
	</div>
);

export default function DocumentWidget({ config }: DashboardWidgetProps) {
	const dispatch = useAppDispatch();
	const documents = useAppSelector(selectDocuments);
	const documentState = useAppSelector(selectDocumentState);
	const [isLoading, setIsLoading] = useState(true);
	const { setSelectedWidget } = useContext(DashboardContentContext)!;
	
	// Opens the full document vault modal
	const openDocumentModal = () => {
		setSelectedWidget('Document');
	};
	
	// Fetch docs only if needed
	useEffect(() => {
		setIsLoading(true);
		
		// Skip fetch if docs are already loaded
		if (documents.length === 0) {
			dispatch(fetchDocumentDrawerMetadata())
				.unwrap()
				.then(() => {
					setIsLoading(false);
				})
				.catch(() => {
					setIsLoading(false);
				});
		} else {
			setIsLoading(false);
		}
	}, [dispatch, documents.length]);

	useEffect(() => {
		//Figure out which documents are new
		const newDocuments = documents.filter(doc => !documentState.documentsData.has(doc.data_ref));

		Promise.all(newDocuments.map((document => {
			dispatch(fetchDocumentDisplayData(document))
		})));
	}, [dispatch, documents])

	function renderPreview() {
		// Show spinner if still loading
		if (isLoading) {
			return <DocumentLoadingState />;
		}
		
		switch (config.sizeLabel) {
			case 'small':
				return <DocumentSmallWidget documents={documents} openModal={openDocumentModal} />;
			case 'medium':
				return <DocumentMediumWidget documents={documents} openModal={openDocumentModal} />;
			case 'large':
				return <DocumentLargeWidget documents={documents} openModal={openDocumentModal} />;
		}
	}

	return (
		<motion.div className="flex-row-center size-full bg-white"
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			exit={{ opacity: 0 }}
		>
			{renderPreview()}
		</motion.div>
	);
}

// Shared props for all widget sizes
type DocumentWidgetSizeProps = {
	documents: DocumentMetadata[];
	openModal: () => void;
};

// Shown when no documents exist
const EmptyDocumentState = () => (
	<div className="flex flex-col items-center justify-center size-full text-gray-500 p-2 sm:p-4">
		<FileText className="w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10 mb-1 sm:mb-2" />
		<p className="text-xs sm:text-sm lg:text-base">No documents</p>
	</div>
);

// Renders document preview with appropriate icon by file type
function DocumentPreviewItem({ document, isListItem = false, iconOnly = false }: {
	document: DocumentMetadata;
	isListItem?: boolean;
	iconOnly?: boolean;
}) {
	const [pdfThumbnail, setPdfThumbnail] = useState<string | null>(null);
	const [isLoading, setIsLoading] = useState<boolean>(document.type === 'application/pdf');
	const doc_data = useAppSelector(state => state.document.documentsData.get(document.data_ref));
	
	useEffect(() => {
		if (document.type === 'application/pdf' && typeof window !== 'undefined' && doc_data) {
			generatePdfThumbnail(doc_data.data, 0.5)
				.then(thumbnail => {
					if (thumbnail !== DEFAULT_PDF_ICON) {
						setPdfThumbnail(thumbnail);
					}
				})
				.catch(error => {
					console.error('Failed to generate PDF thumbnail:', error);
				})
				.finally(() => {
					setIsLoading(false);
				});
		}
	}, [doc_data, document.type]);
	
	// Get the right icon and color for each file type
	const getDocumentTypeInfo = () => {
		// Word docs
		if (document.type.includes('word') || document.type.includes('doc')) {
			return { 
				icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="#2B579A">
					<path d="M23 1v22H7c-1.103 0-2-.897-2-2V3c0-1.103.897-2 2-2h16zm-5.625 13.5H19v1.5h-1.625v1.5H15.75v-1.5h-1.625v-1.5h1.625v-1.5h1.625v1.5zM6 1v22H1V1h5z"/>
				</svg>,
				color: 'bg-blue-100',
				textColor: 'text-blue-600',
				location: 'Trip Documents'
			};
		} 
		// PDFs
		else if (document.type === 'application/pdf') {
			return { 
				icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="#E44D26">
					<path d="M7 2v20H2V2h5zm15 0v20H8V2h14zM15 15.5h2.5V18H15v-2.5zm-4.5 0H13V18h-2.5v-2.5z"/>
				</svg>,
				color: 'bg-red-100',
				textColor: 'text-red-600',
				location: 'Trip Documents'
			};
		}
		// Images
		else if (document.type.startsWith('image/')) {
			return { 
				icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="#10B981">
					<path d="M20 3H4c-1.103 0-2 .897-2 2v14c0 1.103.897 2 2 2h16c1.103 0 2-.897 2-2V5c0-1.103-.897-2-2-2zM4 19V5h16l.002 14H4zM8 13l3-3 2 2 3-3 2 2v4H6v-2h2zm8-4a1 1 0 1 1 0-2 1 1 0 0 1 0 2z"/>
				</svg>,
				color: 'bg-green-100',
				textColor: 'text-green-600',
				location: 'Trip Images'
			};
		}
		// Fallback for other types
		return { 
			icon: <FileText size={24} color="#6B7280" />,
			color: 'bg-gray-100',
			textColor: 'text-gray-600',
			location: 'Trip Documents'
		};
	};
	
	const { icon, color, textColor, location } = getDocumentTypeInfo();
	
	// List view with icon and metadata
	if (isListItem) {
		return (
			<div className="w-full flex items-center p-2 sm:p-3 mb-1 sm:mb-2 rounded-lg bg-white border border-gray-200">
				<div className={`w-7 h-7 sm:w-8 sm:h-8 lg:w-9 lg:h-9 rounded-md ${color} flex items-center justify-center mr-2 sm:mr-3 flex-shrink-0`}>
					{icon}
				</div>
				<div className="flex-grow min-w-0">
					<p className="text-xs sm:text-sm lg:text-base font-medium text-gray-900 truncate">{document.name}</p>
					<p className="text-xs text-gray-500 truncate">{location}</p>
				</div>
			</div>
		);
	}
	
	// Just the icon for compact views
	if (iconOnly) {
		return (
			<div className={`w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-md ${color} flex items-center justify-center`}>
				{icon}
			</div>
		);
	}
	
	// Images get an actual thumbnail
	if (document.type.startsWith('image/')) {
		return (
			<div className="flex items-center p-2 sm:p-3 mb-1 sm:mb-2 rounded-lg bg-white border border-gray-200">
				<div className="w-7 h-7 sm:w-8 sm:h-8 lg:w-9 lg:h-9 rounded-md overflow-hidden mr-2 sm:mr-3 flex-shrink-0">
					<img 
						src={doc_data ? doc_data.data : ''}
						alt={document.name} 
						className="object-cover w-full h-full"
					/>
				</div>
				<div className="flex-grow min-w-0">
					<p className="text-xs sm:text-sm lg:text-base font-medium text-gray-900 truncate">{document.name}</p>
					<p className="text-xs text-gray-500 truncate">{location}</p>
				</div>
			</div>
		);
	} 
	
	// PDFs with generated thumbnails
	if (document.type === 'application/pdf' && pdfThumbnail) {
		return (
			<div className="flex items-center p-2 sm:p-3 mb-1 sm:mb-2 rounded-lg bg-white border border-gray-200">
				<div className="w-7 h-7 sm:w-8 sm:h-8 lg:w-9 lg:h-9 rounded-md overflow-hidden mr-2 sm:mr-3 flex-shrink-0">
					<img 
						src={pdfThumbnail} 
						alt={`${document.name} preview`} 
						className="object-cover w-full h-full"
					/>
				</div>
				<div className="flex-grow min-w-0">
					<p className="text-xs sm:text-sm lg:text-base font-medium text-gray-900 truncate">{document.name}</p>
					<p className="text-xs text-gray-500 truncate">PDF Document</p>
				</div>
			</div>
		);
	}
	
	// Fallback for other files
	return (
		<div className="flex items-center p-2 sm:p-3 mb-1 sm:mb-2 rounded-lg bg-white border border-gray-200">
			<div className={`w-7 h-7 sm:w-8 sm:h-8 lg:w-9 lg:h-9 rounded-md ${color} flex items-center justify-center mr-2 sm:mr-3 flex-shrink-0`}>
				{icon}
			</div>
			<div className="flex-grow min-w-0">
				<p className="text-xs sm:text-sm lg:text-base font-medium text-gray-900 truncate">{document.name}</p>
				<p className="text-xs text-gray-500 truncate">{location}</p>
			</div>
		</div>
	);
}

function DocumentSmallWidget({ documents, openModal }: DocumentWidgetSizeProps) {
	if (!documents.length) return <EmptyDocumentState />;
	const docsData = useAppSelector(state => state.document.documentsData);
	
	// Compact widget with most recent docs
	return (
		<div 
			className="size-full flex flex-col overflow-hidden rounded-lg sm:rounded-xl shadow-sm bg-white p-2 sm:p-3 pr-1 sm:pr-2 cursor-pointer hover:shadow-md transition-shadow"
			onClick={openModal}
		>
			<div className="flex items-center justify-between mb-2 sm:mb-3">
				<h3 className="text-xs sm:text-sm lg:text-base font-semibold text-gray-800">Documents</h3>
				<button 
					className="text-xs text-blue-500 hover:text-blue-600 font-medium transition-colors"
					onClick={(e) => {
						e.stopPropagation(); // Prevent double click event
						openModal();
					}}
				>
					See All
				</button>
			</div>
			
			{/* Scrollable docs list */}
			<div className="flex-grow overflow-y-auto scrollbar-thin pr-1 h-[calc(100%-2rem)] max-h-full">
				{documents.map((doc, index) => (
					<div key={doc._id}>
						<DocumentPreviewItem document={doc} isListItem={true} />
					</div>
				))}
				
				{documents.length > 5 && (
					<div className="text-center mt-1 text-xs text-gray-500">
						{documents.length - 5} more document{documents.length - 5 !== 1 ? 's' : ''}
					</div>
				)}
			</div>
		</div>
	);
}

function DocumentMediumWidget({ documents, openModal }: DocumentWidgetSizeProps) {
	if (!documents.length) return <EmptyDocumentState />;
	const docsData = useAppSelector(state => state.document.documentsData);

	// Mid-sized widget with more document slots
	return (
		<div className="size-full flex flex-col p-3 sm:p-4 pr-1 sm:pr-2 bg-white rounded-lg sm:rounded-xl shadow-sm cursor-pointer hover:shadow-md transition-shadow" onClick={openModal}>
			<div className="flex items-center justify-between mb-2 sm:mb-3 flex-shrink-0">
				<h3 className="text-sm sm:text-base lg:text-lg font-semibold text-gray-800">Documents</h3>
				<button 
					onClick={(e) => {
						e.stopPropagation(); // Prevent double click event
						openModal();
					}}
					className="text-xs text-blue-500 hover:text-blue-600 font-medium transition-colors"
				>
					See All
				</button>
			</div>
			
			{/* Document list */}
			<div className="flex-1 overflow-y-auto scrollbar-thin pr-1 sm:pr-1.5 h-[calc(100%-2.5rem)] max-h-full">
				{documents.map(doc => (
					<div key={doc._id}>
						<DocumentPreviewItem document={doc} isListItem={true} />
					</div>
				))}
			</div>
		</div>
	);
}

function DocumentLargeWidget({ documents, openModal }: DocumentWidgetSizeProps) {
	if (!documents.length) return <EmptyDocumentState />;
	const docsData = useAppSelector(state => state.document.documentsData);

	// Full-size widget showing document vault
	return (
		<div className="size-full flex flex-col p-4 sm:p-5 pr-2 sm:pr-3 bg-white rounded-lg sm:rounded-xl shadow-sm cursor-pointer hover:shadow-md transition-shadow" onClick={openModal}>
			<div className="flex items-center justify-between mb-3 sm:mb-4 flex-shrink-0">
				<h3 className="text-base sm:text-lg lg:text-xl font-semibold text-gray-800">Document Vault</h3>
				<button 
					onClick={(e) => {
						e.stopPropagation(); // Prevent double click event
						openModal();
					}}
					className="text-xs text-blue-500 hover:text-blue-600 font-medium transition-colors"
				>
					See All ({documents.length})
				</button>
			</div>
			
			<div className="flex-1 overflow-y-auto scrollbar-thin pr-1 sm:pr-1.5 h-[calc(100%-3rem)] max-h-full">
				{/* All docs in one list */}
				{documents.map(doc => (
					<div key={doc._id}>
						<DocumentPreviewItem document={doc} isListItem={true} />
					</div>
				))}
				
				{documents.length > 12 && (
					<div className="flex items-center justify-center mt-2 mb-2">
						<button
							onClick={(e) => {
								e.stopPropagation(); // Prevent double click event
								openModal();
							}}
							className="text-xs sm:text-sm text-blue-500 hover:text-blue-600 font-medium px-2 sm:px-3 py-1 bg-blue-50 rounded-md transition-colors"
						>
						</button>
					</div>
				)}
			</div>
		</div>
	);
}
