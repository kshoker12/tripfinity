// DocumentLightbox.tsx
import React from 'react';
import type {DocumentMetadata} from '~/types/documentTypes';
import { useAppSelector} from "~/store/hooks";

interface DocumentLightboxProps {
	document: DocumentMetadata;
	onClose: () => void;
}

export default function DocumentLightbox({ document, onClose }: DocumentLightboxProps) {
	const documentsData =  useAppSelector(state => state.document.documentsData);
	const doc_data = documentsData.get(document.data_ref) || null;

	return (
		<>
			{/* Backdrop */}
			<div 
				className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm transition-opacity duration-300"
				onClick={onClose}
			/>
			
			{/* Modal */}
			<div className="fixed inset-0 z-50 flex items-center justify-center p-4 py-12">
				<div className="w-full max-w-5xl h-[calc(100vh-12rem)]">
					{/* Custom styled modal container */}
					<div className="bg-white rounded-3xl panel-shadow overflow-hidden h-full">
						{/* Modern Header */}
						<div className="flex items-center justify-between px-3 py-1.5 bg-gradient-to-r from-sage to-emerald-700 text-white">
							<div className="flex items-center space-x-2">
								<div className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center">
									<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white">
										<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path>
										<polyline points="14,2 14,8 20,8"></polyline>
									</svg>
								</div>
								<div>
									<h1 className="font-semibold text-sm truncate">{document.name}</h1>
									<p className="text-xs text-white/80 leading-none">Document Preview</p>
								</div>
							</div>
							<button
								onClick={(e) => {
									e.stopPropagation();
									onClose();
								}}
								className="w-6 h-6 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-colors duration-200 flex items-center justify-center"
							>
								<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
									<line x1="18" y1="6" x2="6" y2="18"></line>
									<line x1="6" y1="6" x2="18" y2="18"></line>
								</svg>
							</button>
						</div>

						{/* Content */}
						<div className="p-4 h-[calc(100%-48px)]">
							<div className="w-full h-full bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
								{document.type.startsWith('image/') ? (
									<img 
										src={doc_data ? doc_data.data : ''} 
										alt={document.name} 
										className="w-full h-full object-contain" 
										onClick={(e) => e.stopPropagation()} 
									/>
								) : document.type === 'application/pdf' ? (
									<iframe 
										src={doc_data ? doc_data.data : ''} 
										title={document.name} 
										className="w-full h-full" 
										onClick={(e) => e.stopPropagation()} 
									/>
								) : (
									<div className="flex items-center justify-center h-full">
										<div className="text-center">
											<div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
												<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400">
													<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path>
													<polyline points="14,2 14,8 20,8"></polyline>
												</svg>
											</div>
											<p className="text-gray-500 font-medium">Preview not available</p>
											<p className="text-sm text-gray-400 mt-1">This file type cannot be previewed</p>
										</div>
									</div>
								)}
							</div>
						</div>
					</div>
				</div>
			</div>
		</>
	);
}
