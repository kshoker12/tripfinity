import { FileText, FolderIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { useContext, useEffect, useState } from 'react';
import { DashboardContentContext } from "~/components/dashboard/contexts/DashboardContentContext";
import type { DashboardWidgetSize } from '~/components/dashboard/shared';
import type { DashboardWidgetProps } from '~/routes/Dashboard';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectDocuments, selectDocumentState, selectDocumentsData } from '~/store/selectors/documentSelectors';
import {fetchDocumentDisplayData, fetchDocumentDrawerMetadata} from '~/store/slices/documentSlice';
import type { DocumentMetadata } from '~/types/documentTypes';
import { DEFAULT_PDF_ICON, generatePdfThumbnail } from '~/utils/pdfUtils';

export const documentPreviewSizes: DashboardWidgetSize[] = ['small', 'medium', 'large'];

// Simple spinner while loading
const DocumentLoadingState = () => (
	<div className="flex flex-col items-center justify-center size-full p-2 sm:p-4">
		<div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 lg:h-10 lg:w-10 border-t-2 border-b-2 border-sage mb-1 sm:mb-2"></div>
		<p className="text-xs sm:text-sm lg:text-base text-gray-500">Loading documents...</p>
	</div>
);

export default function DocumentWidget({ config }: DashboardWidgetProps) {
	const dispatch = useAppDispatch();
	const documents = useAppSelector(selectDocuments);
	const documentsData = useAppSelector(selectDocumentsData);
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
		const newDocuments = documents.filter(doc => !(doc.data_ref in documentsData));

		Promise.all(newDocuments.map((document => {
			dispatch(fetchDocumentDisplayData(document))
		})));
	}, [dispatch, documents, documentsData])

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
		<motion.div className="flex-row-center space-x-4 size-full"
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

// Renders document preview with appropriate icon by file type
function DocumentPreviewItem({ document, isListItem = false, iconOnly = false }: {
	document: DocumentMetadata;
	isListItem?: boolean;
	iconOnly?: boolean;
}) {
	const [pdfThumbnail, setPdfThumbnail] = useState<string | null>(null);
	const [isLoading, setIsLoading] = useState<boolean>(document.type === 'application/pdf');
	const doc_data = useAppSelector(state => state.document.documentsData[document.data_ref]);
	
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
				color: 'bg-blue-50',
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
				color: 'bg-red-50',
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
				color: 'bg-green-50',
				textColor: 'text-green-600',
				location: 'Trip Images'
			};
		}
		// Fallback for other types
		return { 
			icon: <FileText size={24} color="#6B7280" />,
			color: 'bg-gray-50',
			textColor: 'text-gray-600',
			location: 'Trip Documents'
		};
	};
	
	const { icon, color, textColor, location } = getDocumentTypeInfo();
	
	// List view with icon and metadata
	if (isListItem) {
		return (
			<div className="group bg-white rounded-lg sm:rounded-xl border border-gray-100 hover:border-sage/30 hover:shadow-sm sm:hover:shadow-md transition-all duration-200">
				<div className="p-3 sm:p-4">
					<div className="flex items-start gap-3 sm:gap-4">
						<div className={`p-2 sm:p-3 rounded-lg sm:rounded-xl ${color} group-hover:bg-sage/20 transition-colors duration-200 flex-shrink-0`}>
							{icon}
						</div>
						<div className="flex-1 min-w-0">
							<h4 className="font-semibold text-gray-900 text-sm sm:text-base mb-1 break-words">
								{document.name}
							</h4>
							<div className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm text-gray-500">
								<FileText size={12} className="sm:w-4 sm:h-4 text-gray-400" />
								<span className="font-medium">{location}</span>
							</div>
						</div>
					</div>
				</div>
			</div>
		);
	}
	
	// Just the icon for compact views
	if (iconOnly) {
		return (
			<div className={`w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-lg ${color} flex items-center justify-center`}>
				{icon}
			</div>
		);
	}
	
	// Images get an actual thumbnail
	if (document.type.startsWith('image/')) {
		return (
			<div className="group bg-white rounded-lg sm:rounded-xl border border-gray-100 hover:border-sage/30 hover:shadow-sm sm:hover:shadow-md transition-all duration-200">
				<div className="p-3 sm:p-4">
					<div className="flex items-start gap-3 sm:gap-4">
						<div className="w-7 h-7 sm:w-8 sm:h-8 lg:w-9 lg:h-9 rounded-lg overflow-hidden flex-shrink-0">
							<img 
								src={doc_data ? doc_data.data : ''}
								alt={document.name} 
								className="object-cover w-full h-full"
							/>
						</div>
						<div className="flex-1 min-w-0">
							<h4 className="font-semibold text-gray-900 text-sm sm:text-base mb-1 break-words">
								{document.name}
							</h4>
							<div className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm text-gray-500">
								<FileText size={12} className="sm:w-4 sm:h-4 text-gray-400" />
								<span className="font-medium">{location}</span>
							</div>
						</div>
					</div>
				</div>
			</div>
		);
	} 
	
	// PDFs with generated thumbnails
	if (document.type === 'application/pdf' && pdfThumbnail) {
		return (
			<div className="group bg-white rounded-lg sm:rounded-xl border border-gray-100 hover:border-sage/30 hover:shadow-sm sm:hover:shadow-md transition-all duration-200">
				<div className="p-3 sm:p-4">
					<div className="flex items-start gap-3 sm:gap-4">
						<div className="w-7 h-7 sm:w-8 sm:h-8 lg:w-9 lg:h-9 rounded-lg overflow-hidden flex-shrink-0">
							<img 
								src={pdfThumbnail} 
								alt={`${document.name} preview`} 
								className="object-cover w-full h-full"
							/>
						</div>
						<div className="flex-1 min-w-0">
							<h4 className="font-semibold text-gray-900 text-sm sm:text-base mb-1 break-words">
								{document.name}
							</h4>
							<div className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm text-gray-500">
								<FileText size={12} className="sm:w-4 sm:h-4 text-gray-400" />
								<span className="font-medium">PDF Document</span>
							</div>
						</div>
					</div>
				</div>
			</div>
		);
	}
	
	// Fallback for other files
	return (
		<div className="group bg-white rounded-lg sm:rounded-xl border border-gray-100 hover:border-sage/30 hover:shadow-sm sm:hover:shadow-md transition-all duration-200">
			<div className="p-3 sm:p-4">
				<div className="flex items-start gap-3 sm:gap-4">
					<div className={`p-2 sm:p-3 rounded-lg sm:rounded-xl ${color} group-hover:bg-sage/20 transition-colors duration-200 flex-shrink-0`}>
						{icon}
					</div>
					<div className="flex-1 min-w-0">
						<h4 className="font-semibold text-gray-900 text-sm sm:text-base mb-1 break-words">
							{document.name}
						</h4>
						<div className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm text-gray-500">
							<FileText size={12} className="sm:w-4 sm:h-4 text-gray-400" />
							<span className="font-medium">{location}</span>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}

function DocumentSmallWidget({ documents, openModal }: DocumentWidgetSizeProps) {
	return (
		<div className="flex flex-col h-full bg-white overflow-hidden relative cursor-pointer transition-all duration-200 w-full" onClick={openModal}>
			{/* Header */}
			<div className="bg-gradient-to-r from-sage to-emerald-700 text-white p-1.5 sm:p-2">
				<div className="flex items-center gap-1 mb-0.5 sm:mb-1">
					<FolderIcon size={10} className="sm:w-2.5 sm:h-2.5 text-white/90" />
					<h3 className="text-[8px] sm:text-[10px] font-bold">Document Drawer</h3>
				</div>
				<p className="text-white/80 text-[6px] sm:text-[8px] font-medium">
					{documents.length} {documents.length === 1 ? 'Document' : 'Documents'}
				</p>
			</div>

			{/* Documents List */}
			<div className="flex-1 overflow-y-auto hide-scrollbar p-1 sm:p-1.5">
				{documents.length === 0 ? (
					<div className="flex flex-col items-center justify-center h-full text-center">
						<div className="w-4 h-4 sm:w-5 sm:h-5 bg-gray-100 rounded-full flex items-center justify-center mb-0.5 sm:mb-1">
							<FileText size={8} className="sm:w-2.5 sm:h-2.5 text-gray-400" />
						</div>
						<h3 className="text-[8px] sm:text-[10px] font-semibold text-gray-700 mb-0.5">No documents</h3>
						<p className="text-gray-500 text-[6px] sm:text-[8px] mb-1 max-w-xs">
							Add documents to your trip.
						</p>
						<div className="flex items-center gap-0.5 text-sage text-[6px] sm:text-[8px] font-medium">
							<FileText size={6} className="sm:w-2 sm:h-2" />
							<span>Click to add</span>
						</div>
					</div>
				) : (
					<div className="space-y-0.5 sm:space-y-1">
						<div className="flex items-center justify-between mb-0.5 sm:mb-1">
							<h4 className="text-[8px] sm:text-[10px] font-semibold text-gray-900">
								Recent
							</h4>
							<div className="w-1.5 h-0.5 sm:w-2 sm:h-0.5 bg-gradient-to-r from-sage to-emerald-500 rounded-full"></div>
						</div>
						<div className="space-y-0.5 sm:space-y-1">
							{documents.slice(0, 2).map((doc) => (
								<div key={doc._id} className="group bg-white rounded-md border border-gray-100 hover:border-sage/30 hover:shadow-sm transition-all duration-200">
									<div className="p-1 sm:p-1.5">
										<div className="flex items-start gap-1 sm:gap-1.5">
											<div className={`p-1 sm:p-1.5 rounded-md ${getDocumentTypeInfo(doc).color} group-hover:bg-sage/20 transition-colors duration-200 flex-shrink-0`}>
												{getDocumentTypeInfo(doc).icon}
											</div>
											<div className="flex-1 min-w-0">
												<h4 className="font-semibold text-gray-900 text-[8px] sm:text-[10px] mb-0.5 break-words">
													{doc.name}
												</h4>
												<div className="flex items-center gap-0.5 text-[6px] sm:text-[8px] text-gray-500">
													<FileText size={6} className="sm:w-2 sm:h-2 text-gray-400" />
													<span className="font-medium truncate">{getDocumentTypeInfo(doc).location}</span>
												</div>
											</div>
										</div>
									</div>
								</div>
							))}
						</div>
					</div>
				)}
			</div>
		</div>
	);
}

function DocumentMediumWidget({ documents, openModal }: DocumentWidgetSizeProps) {
	return (
		<div className="flex flex-col h-full bg-white overflow-hidden relative cursor-pointer transition-all duration-200 w-full" onClick={openModal}>
			{/* Header */}
			<div className="bg-gradient-to-r from-sage to-emerald-700 text-white p-1.5 sm:p-2">
				<div className="flex items-center gap-1 mb-0.5 sm:mb-1">
					<FolderIcon size={12} className="sm:w-3 sm:h-3 text-white/90" />
					<h3 className="text-[10px] sm:text-xs font-bold">Document Drawer</h3>
				</div>
				<p className="text-white/80 text-[8px] sm:text-[10px] font-medium">
					{documents.length} {documents.length === 1 ? 'Document' : 'Documents'}
				</p>
			</div>

			{/* Documents List */}
			<div className="flex-1 overflow-y-auto hide-scrollbar p-1 sm:p-1.5">
				{documents.length === 0 ? (
					<div className="flex flex-col items-center justify-center h-full text-center">
						<div className="w-5 h-5 sm:w-6 sm:h-6 bg-gray-100 rounded-full flex items-center justify-center mb-1 sm:mb-1.5">
							<FileText size={10} className="sm:w-3 sm:h-3 text-gray-400" />
						</div>
						<h3 className="text-[10px] sm:text-xs font-semibold text-gray-700 mb-0.5 sm:mb-1">No documents</h3>
						<p className="text-gray-500 text-[8px] sm:text-[10px] mb-1.5 max-w-xs">
							Add documents to your trip to keep organized.
						</p>
						<div className="flex items-center gap-0.5 sm:gap-1 text-sage text-[8px] sm:text-[10px] font-medium">
							<FileText size={8} className="sm:w-2.5 sm:h-2.5" />
							<span>Click to add documents</span>
						</div>
					</div>
				) : (
					<div className="space-y-1 sm:space-y-1.5">
						<div className="flex items-center justify-between mb-1 sm:mb-1.5">
							<h4 className="text-[10px] sm:text-xs font-semibold text-gray-900">
								Recent Documents
							</h4>
							<div className="w-2 h-0.5 sm:w-3 sm:h-0.5 bg-gradient-to-r from-sage to-emerald-500 rounded-full"></div>
						</div>
						<div className="space-y-1 sm:space-y-1.5">
							{documents.slice(0, 4).map((doc) => (
								<div key={doc._id} className="group bg-white rounded-lg border border-gray-100 hover:border-sage/30 hover:shadow-sm transition-all duration-200">
									<div className="p-1.5 sm:p-2">
										<div className="flex items-start gap-1.5 sm:gap-2">
											<div className={`p-1.5 sm:p-2 rounded-lg ${getDocumentTypeInfo(doc).color} group-hover:bg-sage/20 transition-colors duration-200 flex-shrink-0`}>
												{getDocumentTypeInfo(doc).icon}
											</div>
											<div className="flex-1 min-w-0">
												<h4 className="font-semibold text-gray-900 text-[10px] sm:text-xs mb-0.5 break-words">
													{doc.name}
												</h4>
												<div className="flex items-center gap-0.5 sm:gap-1 text-[8px] sm:text-[10px] text-gray-500">
													<FileText size={8} className="sm:w-2.5 sm:h-2.5 text-gray-400" />
													<span className="font-medium truncate">{getDocumentTypeInfo(doc).location}</span>
												</div>
											</div>
										</div>
									</div>
								</div>
							))}
						</div>
					</div>
				)}
			</div>
		</div>
	);
}

function DocumentLargeWidget({ documents, openModal }: DocumentWidgetSizeProps) {
	return (
		<div className="flex flex-col h-full bg-white overflow-hidden relative cursor-pointer transition-all duration-200 w-full" onClick={openModal}>
			{/* Header */}
			<div className="bg-gradient-to-r from-sage to-emerald-700 text-white p-2 sm:p-3">
				<div className="flex items-center gap-1.5 sm:gap-2 mb-0.5 sm:mb-1">
					<FolderIcon size={14} className="sm:w-4 sm:h-4 text-white/90" />
					<h3 className="text-sm font-bold">Document Drawer</h3>
				</div>
				<p className="text-xs text-white/80 font-medium">
					{documents.length} {documents.length === 1 ? 'Document' : 'Documents'}
				</p>
			</div>

			{/* Documents List */}
			<div className="flex-1 overflow-y-auto hide-scrollbar p-3 sm:p-4">
				{documents.length === 0 ? (
					<div className="flex flex-col items-center justify-center h-full text-center">
						<div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-100 rounded-full flex items-center justify-center mb-2 sm:mb-3">
							<FileText size={20} className="sm:w-6 sm:h-6 text-gray-400" />
						</div>
						<h3 className="text-sm sm:text-base font-semibold text-gray-700 mb-1">No documents</h3>
						<p className="text-gray-500 text-xs sm:text-sm mb-3 sm:mb-4 max-w-xs">
							Add documents to your trip to keep everything organized.
						</p>
						<div className="flex items-center gap-1 sm:gap-2 text-sage text-xs sm:text-sm font-medium">
							<FileText size={14} className="sm:w-4 sm:h-4" />
							<span>Click to add documents</span>
						</div>
					</div>
				) : (
					<div className="space-y-2 sm:space-y-3">
						<div className="flex items-center justify-between mb-2 sm:mb-3">
							<h4 className="text-sm sm:text-base font-semibold text-gray-900">
								Recent Documents
							</h4>
							<div className="w-4 h-1 sm:w-6 sm:h-1 bg-gradient-to-r from-sage to-emerald-500 rounded-full"></div>
						</div>
						<div className="space-y-2 sm:space-y-3">
							{documents.slice(0, 8).map((doc) => (
								<DocumentPreviewItem key={doc._id} document={doc} isListItem={true} />
							))}
						</div>
					</div>
				)}
			</div>
		</div>
	);
}

// Helper function to get document type info
function getDocumentTypeInfo(document: DocumentMetadata) {
	// Word docs
	if (document.type.includes('word') || document.type.includes('doc')) {
		return { 
			icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="#2B579A">
				<path d="M23 1v22H7c-1.103 0-2-.897-2-2V3c0-1.103.897-2 2-2h16zm-5.625 13.5H19v1.5h-1.625v1.5H15.75v-1.5h-1.625v-1.5h1.625v-1.5h1.625v1.5zM6 1v22H1V1h5z"/>
			</svg>,
			color: 'bg-blue-50',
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
			color: 'bg-red-50',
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
			color: 'bg-green-50',
			textColor: 'text-green-600',
			location: 'Trip Images'
		};
	}
	// Fallback for other types
	return { 
		icon: <FileText size={24} color="#6B7280" />,
		color: 'bg-gray-50',
		textColor: 'text-gray-600',
		location: 'Trip Documents'
	};
}
