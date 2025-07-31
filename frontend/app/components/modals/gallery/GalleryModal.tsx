import React, { useState, useRef, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { ToastContainer, showToast, removeToast } from '~/components/modals/gallery/Toast';

// Animation styles
const styles = `
@keyframes fadeIn {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}

@keyframes slideIn {
  from { transform: translateX(100%); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
}

@keyframes fadeInOut {
  0% { opacity: 0; transform: scale(0.95); }
  20% { opacity: 1; transform: scale(1); }
  80% { opacity: 1; transform: scale(1); }
  100% { opacity: 0; transform: scale(0.95); }
}

.animate-fadeIn {
  animation: fadeIn 0.3s ease-out forwards;
}

.animate-toast {
  animation: fadeIn 0.2s ease-out forwards;
}
`;
import { selectTrip } from '~/store/selectors/appSelectors';
import { selectAllImages, selectGalleryLoading, selectGalleryError } from '~/store/selectors/gallerySelectors';
import { selectUserProfile } from '~/store/selectors/userSelector';
import { deleteGalleryImages, initGalleryImages } from '~/store/slices/gallerySlice';
import type { GalleryImage } from '~/types/galleryTypes';
import { compressImages, getCompressionStats, formatFileSize } from '~/utils/imageCompression';
import { XIcon } from 'lucide-react';

// Modal for confirming image deletion
function DeleteConfirmationModal({
	show,
	onCancel,
	onConfirm,
	imageToDelete,
	currentImage,
	allImages
}: {
	show: boolean;
	onCancel: () => void;
	onConfirm: () => void;
	imageToDelete: string | string[];
	currentImage?: string;
	allImages: GalleryImage[];
}) {
	if (!show) return null;

	// Find images to show in preview
	const imagesToDelete = Array.isArray(imageToDelete)
		? allImages.filter(img => imageToDelete.includes(img._id))
		: [];

	return (
		<div
			className="fixed inset-0 z-[9999]"
			onClick={onCancel}
		>
			<style dangerouslySetInnerHTML={{ __html: styles }} />
			{/* Overlay with the gallery visible behind */}

			<div className="absolute inset-0 flex items-center justify-center pointer-events-none">
				<div
					className="bg-white/95 shadow-2xl rounded-lg p-6 pointer-events-auto relative border border-gray-200 backdrop-blur-md transform transition-all duration-200 ease-in-out"
					style={{
						maxWidth: Array.isArray(imageToDelete) && imagesToDelete.length > 1 ? '500px' : '350px',
						animation: 'fadeIn 0.2s ease-out'
					}}
					onClick={(e) => e.stopPropagation()}
				>
					{/* Show preview of image being deleted for single image deletion */}
					{!Array.isArray(imageToDelete) && currentImage && (
						<div className="flex justify-center mb-4">
							<img
								src={currentImage}
								alt="Image to delete"
								className="h-40 max-w-full object-contain rounded-md border border-gray-100"
							/>
						</div>
					)}

					{/* Show previews of multiple images for bulk deletion */}
					{Array.isArray(imageToDelete) && imagesToDelete.length > 0 && (
						<div className="mb-4">
							<div className="grid grid-cols-3 gap-2 max-h-40 overflow-y-auto p-1">
								{imagesToDelete.map((img) => (
									<div key={img._id} className="relative rounded overflow-hidden">
										<img
											src={img.url}
											alt={img.title || 'Image'}
											className="w-full h-20 object-cover rounded border border-gray-100"
										/>
									</div>
								))}
							</div>
						</div>
					)}

					<h3 className="text-lg font-semibold text-gray-900 mb-3">
						Confirm Delete
					</h3>

					<p className="text-gray-600 mb-6">
						{Array.isArray(imageToDelete) && imageToDelete.length > 0
							? `Are you sure you want to delete ${imageToDelete.length} image${imageToDelete.length > 1 ? 's' : ''}? This action cannot be undone.`
							: 'Are you sure you want to delete this image? This action cannot be undone.'
						}
					</p>

					<div className="flex gap-3 justify-end">
						<button
							onClick={onCancel}
							className="px-4 py-2 text-gray-600 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors font-medium"
						>
							Cancel
						</button>
						<button
							onClick={onConfirm}
							className="px-4 py-2 text-white bg-red-600 rounded-md hover:bg-red-700 transition-colors font-medium shadow-sm"
						>
							Delete
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}

export default function GalleryModal() {
	const dispatch = useAppDispatch();
	const fileInputRef = useRef<HTMLInputElement>(null);

	const images = useAppSelector(selectAllImages);
	const isLoading = useAppSelector(selectGalleryLoading);
	const error = useAppSelector(selectGalleryError);

	const [selectedIds, setSelectedIds] = useState<string[]>([]);
	const [isSelecting, setIsSelecting] = useState(false);

	const [lightboxOpen, setLightboxOpen] = useState(false);
	const [currentIndex, setCurrentIndex] = useState(0);

	// Confirmation modal state
	const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
	const [imageToDelete, setImageToDelete] = useState<string | string[]>([]);
	const [currentImageUrl, setCurrentImageUrl] = useState<string | undefined>(undefined);
	const userId = useAppSelector(selectUserProfile)!._id;
	const tripId = useAppSelector(selectTrip)!._id;

	// Handle escape key to close modal
	useEffect(() => {
		if (!showDeleteConfirm) return;

		const handleEscape = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				setShowDeleteConfirm(false);
			}
		};

		window.addEventListener('keydown', handleEscape);
		return () => window.removeEventListener('keydown', handleEscape);
	}, [showDeleteConfirm]);

	function readFileAsText(file: File): Promise<string> {
		return new Promise((resolve, reject) => {
			const reader = new FileReader();
			reader.onload = () => resolve(reader.result as string);
			reader.onerror = reject;
			reader.readAsDataURL(file);
		});
	}

	const handleUploadClick = () => fileInputRef.current?.click();

	// Function to handle image downloads
	const handleDownload = (img: GalleryImage) => {
		// Create a temporary anchor element
		const anchor = document.createElement('a');
		anchor.href = img.url;
		anchor.download = img.title || `tripfinity-image-${Date.now()}.jpg`;
		document.body.appendChild(anchor);
		anchor.click();
		document.body.removeChild(anchor);
	};

	const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const files = e.target.files;
		console.log("handle file upload triggered", files);
		if (!files?.length) return;

		// Store file count before processing
		const fileCount = files.length;

		// Show a loading toast notification and store its ID
		const loadingToastId = showToast(`Compressing and uploading ${fileCount} image${fileCount > 1 ? 's' : ''}...`, 'info', 15000);

		const imagesData: Partial<GalleryImage>[] = [];

		try {
			// Step 1: Compress all images
			const fileArray = Array.from(files);
			const compressionResults = await compressImages(fileArray);
			
			// Get compression statistics
			const stats = getCompressionStats(compressionResults);
			
			// Update loading message with compression info
			removeToast(loadingToastId);
			const compressionToastId = showToast(
				`Compressed ${fileCount} image${fileCount > 1 ? 's' : ''} (${stats.formattedSpaceSaved} saved). Uploading...`, 
				'info', 
				10000
			);

			// Step 2: Read compressed files as base64
			const imageReadPromises: Promise<string>[] = [];
			for (const result of compressionResults) {
				const fileURL = URL.createObjectURL(result.file);
				const date = new Date().toISOString();
				imageReadPromises.push(readFileAsText(result.file));
				const imageData: Partial<GalleryImage> = {
					url: fileURL,
					title: result.file.name,
					user_id: userId,
					trip_id: tripId,
					createdAt: date,
					updatedAt: date,
				}
				imagesData.push(imageData);
			}

			// Wait for all promises to settle
			const imageReps = (await Promise.allSettled(imageReadPromises))
				.flatMap((imageRep) => imageRep.status === "fulfilled" ? imageRep.value : []);

			// Count successful uploads
			const successCount = imageReps.length;

			// Prepare data and dispatch
			const imagesDataWithReps = imageReps.map((imageRep, index) => ({
				...imagesData[index],
				url: imageRep
			}));

			// Dispatch to store and wait for it to complete
			await Promise.resolve(dispatch(initGalleryImages(imagesDataWithReps)));

			fileInputRef.current!.value = '';

			// Remove the compression toast
			removeToast(compressionToastId);

			// Show success toast notification with compression statistics
			const plural = successCount > 1 ? 's' : '';
			const compressionMessage = stats.averageCompressionRatio > 10 
				? ` (${Math.round(stats.averageCompressionRatio)}% smaller)`
				: '';
			showToast(
				`Successfully uploaded ${successCount} image${plural}${compressionMessage}`, 
				'success'
			);

			// Log compression statistics for debugging
			console.log('Image compression stats:', {
				originalSize: stats.formattedOriginalSize,
				compressedSize: stats.formattedCompressedSize,
				spaceSaved: stats.formattedSpaceSaved,
				averageCompressionRatio: Math.round(stats.averageCompressionRatio) + '%'
			});

		} catch (error) {
			console.error('Error uploading images:', error);
			// Remove loading toast first
			removeToast(loadingToastId);
			// Show error toast notification
			showToast('Failed to upload images. Please try again.', 'error');
		}
	};

	const handleSelectToggle = () => {
		setIsSelecting((s) => !s);
		if (isSelecting) setSelectedIds([]);
	};
	const toggleSelectImage = (id: string) => {
		if (!isSelecting) return;
		setSelectedIds((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
	};

	// Delete confirmation functions
	const handleDeleteRequest = (imageIds: string | string[], imageUrl?: string) => {
		setImageToDelete(imageIds);
		setCurrentImageUrl(imageUrl);
		setShowDeleteConfirm(true);
	};

	const confirmDelete = async () => {
		// Hide the confirmation modal immediately
		setShowDeleteConfirm(false);

		// Store the count before clearing states
		const count = Array.isArray(imageToDelete) ? imageToDelete.length : 1;
		const deleteIds = Array.isArray(imageToDelete) ? [...imageToDelete] : [imageToDelete];

		// Show a loading toast and store its ID
		const loadingToastId = showToast(
			Array.isArray(imageToDelete)
				? `Deleting ${count} image${count !== 1 ? 's' : ''}...`
				: 'Deleting image...',
			'info',
			10000
		);

		try {
			// Handle deletion based on whether we're deleting one or multiple images
			if (Array.isArray(imageToDelete)) {
				// Use await to ensure the deletion completes before showing success toast
				await Promise.resolve(dispatch(deleteGalleryImages(deleteIds)));

				setSelectedIds([]);
				// Exit selection mode after deletion
				setIsSelecting(false);

				// Remove loading toast first
				removeToast(loadingToastId);

				// Show success toast notification for multiple images
				showToast(`Successfully deleted ${count} image${count !== 1 ? 's' : ''}`, 'success');
			} else {
				// Use await to ensure the deletion completes before showing success toast
				await Promise.resolve(dispatch(deleteGalleryImages(deleteIds)));

				// Remove loading toast first
				removeToast(loadingToastId);

				// Show success toast notification for single image
				showToast('Image deleted successfully', 'success');
			}
		} catch (error) {
			console.error('Error deleting images:', error);
			// Remove loading toast first
			removeToast(loadingToastId);
			// Show error toast notification
			showToast('Failed to delete image(s). Please try again.', 'error');
		}

		// Clear delete state
		setImageToDelete([]);
		setCurrentImageUrl(undefined);
	};

	const cancelDelete = () => {
		setShowDeleteConfirm(false);
		setImageToDelete([]);
		setCurrentImageUrl(undefined);
	};

	const handleBulkDelete = () => {
		handleDeleteRequest(selectedIds);
		// No need to manually exit selection mode here as confirmDelete will handle it
	};

	const openLightbox = (idx: number) => {
		setCurrentIndex(idx);
		setLightboxOpen(true);
	};
	const closeLightbox = () => setLightboxOpen(false);
	const showPrev = () => setCurrentIndex((ci) => (ci - 1 + images.length) % images.length);
	const showNext = () => setCurrentIndex((ci) => (ci + 1) % images.length);

	return (
		<div className="flex flex-col min-w-[90vw] sm:min-w-[80vw] md:min-w-[70vw] lg:min-w-[80vw] max-w-[95vw] h-[85vh] max-h-[95vh] overflow-hidden">
			{/* Toast container for notifications */}
			<ToastContainer />
			{/* Fixed header section */}
			<div className="bg-white p-4 sm:p-5 pb-3 flex-shrink-0 sticky top-0 z-10">
				{/* Gallery title */}
				<h2 className="text-xl sm:text-2xl font-extrabold mb-3">My Trip Gallery</h2>

				{/* Action buttons */}
				<div className="flex flex-wrap items-center gap-2 sm:gap-3">
					<button
						onClick={handleSelectToggle}
						className={`h-9 px-4 rounded-md flex items-center justify-center font-medium transition-all text-sm
            ${isSelecting ? 'bg-gray-100 text-gray-800 shadow-inner' : 'bg-white text-blue-600 shadow-sm hover:bg-blue-50'}`}
					>
						{isSelecting ? 'Cancel' : 'Select'}
					</button>

					<button
						onClick={handleUploadClick}
						disabled={isLoading}
						className="h-9 px-4 rounded-md flex items-center justify-center bg-white text-green-600 shadow-sm hover:bg-green-50 disabled:opacity-50 transition-all text-sm"
					>
						Upload
					</button>


					{isSelecting && selectedIds.length > 0 && (
						<>
							<div className="h-5 mx-1 border-r border-gray-300"></div>

							<span className="text-sm text-gray-500">
								{selectedIds.length} selected
							</span>

							<button
								onClick={() => {
									// Download all selected images
									selectedIds.forEach(id => {
										const img = images.find(img => img._id === id);
										if (img) handleDownload(img);
									});
									// Clear selection after downloading
									setSelectedIds([]);
									setIsSelecting(false);
								}}
								className="h-9 px-4 rounded-md flex items-center justify-center bg-white text-blue-600 shadow-sm hover:bg-blue-50 transition-all text-sm"
							>
								Download
							</button>

							<button
								onClick={() => {
									// Make sure we have selected IDs before showing confirmation
									if (selectedIds.length > 0) {
										// For bulk delete, we don't need a specific image URL since we'll show thumbnails of all selected
										handleDeleteRequest(selectedIds);
									}
								}}
								className="h-9 px-4 rounded-md flex items-center justify-center bg-white text-red-600 shadow-sm hover:bg-red-50 transition-all text-sm"
							>
								Delete
							</button>
						</>
					)}
				</div>

				<input type="file" accept="image/*" multiple ref={fileInputRef} onChange={handleFileUpload} className="hidden" />

				{/* Show error message if any */}
				{error && <div className="rounded-lg bg-red-50 px-3 sm:px-4 py-2 text-red-600 text-xs sm:text-sm lg:text-base mt-2">{error}</div>}
			</div>

			{/* Content area */}
			<div className="flex-1 p-4 sm:p-5 pt-3 overflow-y-auto">
				{/* Loading and empty state handling */}
				{isLoading && images.length === 0 ? (
					<div className="flex items-center justify-center h-full">
						<p className="text-center text-gray-500 text-sm sm:text-base lg:text-lg">Loading images…</p>
					</div>
				) : images.length === 0 ? (
					<div className="flex items-center justify-center h-full">
						<p className="text-center text-gray-500 text-sm sm:text-base lg:text-lg">No images yet.</p>
					</div>
				) : (
					// Image grid layout
					<div className="grid gap-2 sm:gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 pb-4">

						{images.map((img, idx) => {
							const isSelected = selectedIds.includes(img._id);
							return (
								<div
									key={img._id}
									onClick={() => (isSelecting ? toggleSelectImage(img._id) : openLightbox(idx))}
									className={`relative group rounded-lg overflow-hidden transform transition-all
                  ${isSelected ? 'ring-4 ring-black-600 shadow-inner border border-white' : 'shadow-md hover:shadow-lg'}`}
								>
									<img
										src={img.url}
										alt={img.title}
										className="w-full aspect-square object-cover rounded-lg transition-opacity duration-200"
										loading="lazy"
									/>

									{/* Selection indicator */}
									{isSelected && (
										<div className="absolute top-2 right-2 bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center shadow-md">
											✓
										</div>
									)}

									{/* Image title tooltip on hover */}
									{img.title && (
										<div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-1 opacity-0 group-hover:opacity-100 transition-opacity truncate">
											{img.title}
										</div>
									)}

									{/* Only show delete button on hover when not in selection mode */}
									{!isSelecting && (
										<button
											onClick={(e) => {
												e.stopPropagation();
												handleDeleteRequest(img._id, img.url);
											}}
											className="absolute top-1 right-1 rounded-full bg-white/80 p-1 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity text-xs"
											title="Delete image"
										>
											❌
										</button>
									)}
								</div>
							);
						})}
					</div>
				)}
			</div>

{/* Lightbox modal for image preview */}
		{lightboxOpen && images.length > 0 && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-95" onClick={closeLightbox}>
					{/* Blurred background overlay */}
					<div className="absolute inset-0 backdrop-blur-sm"></div>
					
					{/* Image counter */}
					<div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-white bg-black/60 px-4 py-2 rounded-full text-sm backdrop-blur-sm z-20 border border-white/10">
						{currentIndex + 1} of {images.length}
					</div>

					{/* Prev button */}
					<button
						onClick={(e) => {
							e.stopPropagation();
							showPrev();
						}}
						className="absolute left-2 sm:left-6 text-white hover:text-gray-300 text-4xl sm:text-5xl z-20 bg-black/20 hover:bg-black/40 rounded-full w-12 h-12 flex items-center justify-center transition-all duration-300 transform hover:scale-110"
					>
						‹
					</button>

					{/* Main image container */}
					<div className="relative max-w-[90vw] max-h-[85vh] z-10">
						<div className="bg-gradient-to-b from-black/30 via-transparent to-black/30 absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
						
						{/* Close button */}
						<button
							onClick={(e) => {
								e.stopPropagation();
								closeLightbox();
							}}
							className="absolute top-2 right-2 text-white hover:text-gray-300 z-20 bg-black/50 hover:bg-black/70 rounded-full w-10 h-10 flex items-center justify-center transition-all duration-300 ease-in-out border border-white/20 shadow-lg"
							title="Close preview"
						>
							<span className="text-xl">✕</span>
						</button>
						
						<img 
							src={images[currentIndex].url} 
							alt={images[currentIndex].title || ''} 
							className="max-h-[75vh] max-w-full rounded-lg mx-auto object-contain shadow-2xl border border-white/5" 
							style={{ objectFit: "contain" }}
						/>
						
						{/* Image info bar */}
						<div className="flex justify-between items-center mt-4 bg-black/50 rounded-xl p-4 backdrop-blur-md border border-white/10 transform transition-all">
							<div className="text-white text-sm sm:text-base truncate max-w-[60%] font-medium">
								{images[currentIndex].title || 'Untitled Image'}
							</div>
							
							<button
								onClick={(e) => {
									e.stopPropagation();
									handleDownload(images[currentIndex]);
								}}
								className="bg-white/90 text-blue-600 hover:bg-white rounded-md px-4 py-2 transition-all duration-300 flex items-center gap-2 text-sm font-medium transform hover:scale-105"
								title="Download image"
							>
								<span className="hidden sm:inline">Download</span>
								<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
									<path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L10 12.586l2.293-2.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
									<path fillRule="evenodd" d="M10 3a1 1 0 011 1v9.586l2.293-2.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 111.414-1.414L9 13.586V4a1 1 0 011-1z" clipRule="evenodd" />
								</svg>
							</button>
						</div>
					</div>

					{/* Next button */}
					<button
						onClick={(e) => {
							e.stopPropagation();
							showNext();
						}}
						className="absolute right-2 sm:right-6 text-white hover:text-gray-300 text-4xl sm:text-5xl z-20 bg-black/20 hover:bg-black/40 rounded-full w-12 h-12 flex items-center justify-center transition-all duration-300 transform hover:scale-110"
					>
						›
					</button>
				</div>
			)}			{/* Delete confirmation modal */}
			<DeleteConfirmationModal
				show={showDeleteConfirm}
				onCancel={cancelDelete}
				onConfirm={confirmDelete}
				imageToDelete={imageToDelete}
				currentImage={currentImageUrl}
				allImages={images}
			/>
		</div>
	);
}
