// AddDocumentDialog.tsx
import React, { useState, useRef } from 'react';
import type { UploadedDocument} from '~/types/documentTypes';
import { ViewType } from '~/types/documentTypes';
import { useAppSelector, useAppDispatch } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import { selectUserProfile } from '~/store/selectors/userSelector';
import { registerSnackbarItems } from '~/store/slices/snackbarSlice';
import type { SnackbarItem } from '~/types/snackbarTypes';
import { compressImage } from '~/utils/imageCompression';

interface AddDocumentDialogProps {
	open: boolean;
	onClose: () => void;
	onSave: (document: UploadedDocument) => void;
	view: ViewType;
}

function AddDocumentDialog({ open, onClose, onSave, view }: AddDocumentDialogProps) {
	const [name, setName] = useState('');
	const [file, setFile] = useState<File | null>(null);
	const [data, setData] = useState<string | null>(null);
	const [aspectRatio, setAspectRatio] = useState<number | undefined>(undefined);
	const [error, setError] = useState<string | null>(null);
	const fileInputRef = useRef<HTMLInputElement>(null);
	const trip = useAppSelector(selectTrip)!;
	const userId = useAppSelector(selectUserProfile)!._id;
	const dispatch = useAppDispatch();

	const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
		const selectedFile = event.target.files?.[0];
		if (!selectedFile) return;
		if (selectedFile.size > 2 * 1024 * 1024) {
			setError('File size must be less than 2 MB');
			return;
		}

		setError(null);
		
		// Process the file (compress if it's an image)
		let processedFile = selectedFile;
		
		// If it's an image, compress it in the background
		if (selectedFile.type.startsWith("image/")) {
			try {
				const compressionResult = await compressImage(selectedFile, {
					quality: 0.6,
					maxWidth: 1920,
					maxHeight: 1080,
					mimeType: 'image/jpeg'
				});
				
				processedFile = compressionResult.file;
				
			} catch (compressionError) {
				console.error('Image compression failed:', compressionError);
				// Continue with original file if compression fails
				processedFile = selectedFile;
			}
		}

		setFile(processedFile);
		setName(processedFile.name.split('.')[0]);

		const reader = new FileReader();
		reader.onloadend = () => {
			setData(reader.result as string);

			if (processedFile.type.startsWith("image/")) {
				// Calculate aspect ratio for images
				const img = new Image();
				img.onload = () => setAspectRatio(img.width / img.height);
				img.src = reader.result as string;
			} else if (processedFile.type === 'application/pdf') {
				setAspectRatio(1);
			}
		};
		reader.readAsDataURL(processedFile);
	};

	const handleSave = () => {
		if (error) return;

		if (file && name.trim() && data) {
			const newDocument: UploadedDocument = {
				name: name.trim(),
				trip_id: trip?._id,
				user_id: userId,
				type: file.type,
				kind: view,
				aspectRatio: aspectRatio,
				data: data
			};
			
			// Show success snackbar
			const successSnackbar: SnackbarItem = {
				id: '',
				type: 'success',
				title: 'Document Added',
				message: `"${name.trim()}" has been added to ${view === ViewType.Personal ? 'personal' : 'shared'} documents`,
				icon: '📄',
				timeout: 4
			};
			dispatch(registerSnackbarItems([successSnackbar]));
			
			onSave(newDocument);
			handleClose();
		}
	};

	const handleClose = () => {
		setFile(null);
		setName('');
		setData(null);
		onClose();
	};

	if (!open) return null;

	return (
		<>
			{/* Backdrop */}
			<div 
				className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm transition-opacity duration-300"
				onClick={handleClose}
			/>
			
			{/* Modal */}
			<div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
				<div className="w-full max-w-4xl h-[80vh]">
					{/* Custom styled modal container */}
					<div className="bg-white rounded-3xl panel-shadow overflow-hidden h-full flex flex-col pointer-events-auto">
						{/* Modern Header */}
						<div className="flex items-center justify-between px-3 py-1.5 bg-gradient-to-r from-sage to-emerald-700 text-white">
							<div className="flex items-center space-x-2">
								<div className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center">
									<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white">
										<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path>
										<polyline points="14,2 14,8 20,8"></polyline>
										<line x1="12" y1="11" x2="12" y2="17"></line>
										<line x1="9" y1="14" x2="15" y2="14"></line>
									</svg>
								</div>
								<div>
									<h1 className="font-semibold text-sm">Add New Document</h1>
									<p className="text-xs text-white/80 leading-none">Upload to {view === ViewType.Personal ? 'personal' : 'shared'} collection</p>
								</div>
							</div>
							<button
								onClick={handleClose}
								className="w-6 h-6 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-colors duration-200 flex items-center justify-center"
							>
								<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
									<line x1="18" y1="6" x2="6" y2="18"></line>
									<line x1="6" y1="6" x2="18" y2="18"></line>
								</svg>
							</button>
						</div>

						{/* Content */}
						<div className="p-6 flex-1 flex flex-col">
							<div className="flex gap-6 flex-1">
								{/* Left side - Preview */}
								<div className="w-1/2 flex-column items-center flex-1">
									<div className="w-full flex-1 bg-white rounded-xl border border-gray-200 shadow-sm flex items-center justify-center overflow-hidden">
										{data ? (
											<Preview data={data} file={file}/>
										) : (
											<div className="text-gray-400 text-center">
												<div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
													<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400">
														<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path>
														<polyline points="14,2 14,8 20,8"></polyline>
													</svg>
												</div>
												<p className="font-medium text-gray-500 mb-1">No file selected</p>
												<p className="text-sm text-gray-400">Supported: PNG, JPG, JPEG, PDF</p>
											</div>
										)}
									</div>
								</div>

								{/* Right side - Upload controls */}
								<div className="w-1/2 flex-column gap-4">
									<input type="file" ref={fileInputRef} onChange={handleFileSelect} accept=".png,.jpg,.jpeg,.pdf" className="hidden" />
									
									{/* Upload Button */}
									<button
										onClick={() => fileInputRef.current?.click()}
										className="w-full h-12 bg-gradient-to-r from-sage to-emerald-700 hover:from-sage/90 hover:to-emerald-700/90 text-white rounded-xl font-medium transition-all duration-200 shadow-sm hover:shadow-md flex items-center justify-center gap-3"
									>
										<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
											<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
											<polyline points="7,10 12,15 17,10"></polyline>
											<line x1="12" y1="15" x2="12" y2="3"></line>
										</svg>
										Select File
									</button>

									{/* Document Name Input */}
									<div className="flex-column gap-1">
										<label className="text-sm font-medium text-gray-700">Document Name</label>
										<input
											type="text"
											value={name}
											onChange={(e) => setName(e.target.value)}
											placeholder="Enter document name..."
											className="w-full h-12 px-4 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sage/50 focus:border-sage transition-colors"
											required
										/>
									</div>

									{/* File Info */}
									{file && (
										<div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
											<div className="text-sm text-gray-600">
												<div className="flex items-center gap-2 mb-2">
													<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-sage">
														<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path>
														<polyline points="14,2 14,8 20,8"></polyline>
													</svg>
													<span className="font-medium">{file.name}</span>
												</div>
												<p className="text-xs text-gray-500">Size: {(file.size / 1024 / 1024).toFixed(2)} MB</p>
											</div>
										</div>
									)}

									{/* Error Message */}
									{error && (
										<div className="bg-red-50 border border-red-200 rounded-xl p-4">
											<div className="flex items-center gap-2">
												<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-500">
													<circle cx="12" cy="12" r="10"></circle>
													<line x1="15" y1="9" x2="9" y2="15"></line>
													<line x1="9" y1="9" x2="15" y2="15"></line>
												</svg>
												<span className="text-red-600 text-sm font-medium">{error}</span>
											</div>
										</div>
									)}
								</div>
							</div>

							{/* Action Buttons */}
							<div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200">
								<button
									onClick={handleClose}
									className="px-6 py-3 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl font-medium transition-colors duration-200"
								>
									Cancel
								</button>
								<button
									onClick={handleSave}
									disabled={!file || !name.trim()}
									className="px-6 py-3 bg-gradient-to-r from-sage to-emerald-700 hover:from-sage/90 hover:to-emerald-700/90 disabled:from-gray-300 disabled:to-gray-300 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-all duration-200 shadow-sm hover:shadow-md"
								>
									Save Document
								</button>
							</div>
						</div>
					</div>
				</div>
			</div>
		</>
	);
}


interface PreviewProps {
	data: string;
	file: File | null;
}


function Preview({data, file}: PreviewProps) {

	return (
		<>
			{file && (isPDF(file) ? (
				<iframe src={data} className="w-full h-full" />
			) : (
				<img src={data} alt="Preview" className="max-w-full max-h-full object-contain" />
			))}
		</>
	);
}

const isPDF = (file: File | null): boolean => {
	if (!file || !file.type) return false;

	// Check for common PDF MIME types
	const pdfMimeTypes = [
		'application/pdf',
		'application/x-pdf',
		'application/acrobat',
		'application/vnd.pdf'
	];

	return pdfMimeTypes.some(mimeType => file.type.toLowerCase() === mimeType);
};


export default AddDocumentDialog;