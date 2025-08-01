import React, { useState, useRef, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import { selectAllImages, selectGalleryLoading, selectGalleryError } from '~/store/selectors/gallerySelectors';
import { selectUserProfile } from '~/store/selectors/userSelector';
import { deleteGalleryImages, initGalleryImages, fetchGalleryImages } from '~/store/slices/gallerySlice';
import type { GalleryImage } from '~/types/galleryTypes';
import { compressImages, getCompressionStats, formatFileSize } from '~/utils/imageCompression';
import { XIcon } from 'lucide-react';
import {setModalCloseButtonVisible} from "~/store/slices/modalUISlice";
import MaterialIcon from '~/components/shared/MaterialIcon';
import { registerSnackbarItems } from '~/store/slices/snackbarSlice';
import type { SnackbarItem } from '~/types/snackbarTypes';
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
	const [localLoading, setLocalLoading] = useState(true);

	// Fetch images only if needed
	useEffect(() => {
		setLocalLoading(true);
		
		// Skip fetch if images are already loaded
		if (images.length === 0) {
			dispatch(fetchGalleryImages())
				.unwrap()
				.then(() => {
					setLocalLoading(false);
				})
				.catch(() => {
					setLocalLoading(false);
				});
		} else {
			setLocalLoading(false);
		}
	}, [dispatch, images.length]);

	const [selectedIds, setSelectedIds] = useState<string[]>([]);
	const [isSelecting, setIsSelecting] = useState(false);
	const [lightboxOpen, setLightboxOpen] = useState(false);
	const [currentIndex, setCurrentIndex] = useState(0);
	const [imageToDelete, setImageToDelete] = useState<string | string[]>([]);
	const [currentImageUrl, setCurrentImageUrl] = useState<string | undefined>(undefined);
	const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
	const [imageToDeleteId, setImageToDeleteId] = useState<string | null>(null);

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

	useEffect(() => {
		dispatch(setModalCloseButtonVisible(!lightboxOpen));
	}, [lightboxOpen, dispatch]);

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
		const loadingToastId = showToast(`Uploading ${fileCount} image${fileCount > 1 ? 's' : ''}...`, 'info', 15000);

		const imagesData: Partial<GalleryImage>[] = [];

		try {
			// Step 1: Compress all images
			const fileArray = Array.from(files);
			const compressionResults = await compressImages(fileArray);
			
			// Get compression statistics
			const stats = getCompressionStats(compressionResults);
			
			// Remove the initial loading toast and show compression toast
			removeToast(loadingToastId);
			const compressionToastId = showToast(
				`Uploading ${fileCount} image${fileCount > 1 ? 's' : ''}...`, 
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

			// Show success snackbar notification
			const plural = successCount > 1 ? 's' : '';
			const successSnackbar: SnackbarItem = {
				id: '',
				type: 'success',
				title: 'Upload Successful',
				message: `Successfully uploaded ${successCount} image${plural}`,
				icon: '📸',
				timeout: 4
			};
			dispatch(registerSnackbarItems([successSnackbar]));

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
			// Show error snackbar notification
			const errorSnackbar: SnackbarItem = {
				id: '',
				type: 'error',
				title: 'Upload Failed',
				message: 'Failed to upload images. Please try again.',
				icon: '❌',
				timeout: 5
			};
			dispatch(registerSnackbarItems([errorSnackbar]));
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
	const handleDeleteRequest = (imageId: string) => {
		setImageToDeleteId(imageId);
		setShowDeleteConfirm(true);
	};

	const handleConfirmDelete = async () => {
		if (!imageToDeleteId) return;

		// Show a loading toast and store its ID
		const loadingToastId = showToast('Deleting image...', 'info', 10000);

		try {
			// Use await to ensure the deletion completes before showing success snackbar
			await Promise.resolve(dispatch(deleteGalleryImages([imageToDeleteId])));

			// Remove the loading toast
			removeToast(loadingToastId);

			// Show success snackbar notification
			const successSnackbar: SnackbarItem = {
				id: '',
				type: 'success',
				title: 'Image Deleted',
				message: 'Image deleted successfully',
				icon: '🗑️',
				timeout: 4
			};
			dispatch(registerSnackbarItems([successSnackbar]));

			// Clear delete state
			setImageToDeleteId(null);
			setShowDeleteConfirm(false);
		} catch (error) {
			console.error('Error deleting image:', error);
			// Remove loading toast first
			removeToast(loadingToastId);
			// Show error snackbar notification
			const errorSnackbar: SnackbarItem = {
				id: '',
				type: 'error',
				title: 'Delete Failed',
				message: 'Failed to delete image. Please try again.',
				icon: '❌',
				timeout: 5
			};
			dispatch(registerSnackbarItems([errorSnackbar]));
		}
	};

	const handleCancelDelete = () => {
		setImageToDeleteId(null);
		setShowDeleteConfirm(false);
	};

	const handleBulkDelete = () => {
		if (selectedIds.length === 0) return;

		// Show a loading toast and store its ID
		const loadingToastId = showToast(`Deleting ${selectedIds.length} image${selectedIds.length !== 1 ? 's' : ''}...`, 'info', 10000);

		// Use the existing delete function with the array of IDs
		dispatch(deleteGalleryImages(selectedIds))
			.then(() => {
				// Remove the loading toast
				removeToast(loadingToastId);
				// Show success snackbar notification
				const successSnackbar: SnackbarItem = {
					id: '',
					type: 'success',
					title: 'Images Deleted',
					message: `Successfully deleted ${selectedIds.length} image${selectedIds.length !== 1 ? 's' : ''}`,
					icon: '🗑️',
					timeout: 4
				};
				dispatch(registerSnackbarItems([successSnackbar]));
				// Clear selection
				setSelectedIds([]);
				setIsSelecting(false);
			})
			.catch((error) => {
				console.error('Error deleting images:', error);
				// Remove loading toast first
				removeToast(loadingToastId);
				// Show error snackbar notification
				const errorSnackbar: SnackbarItem = {
					id: '',
					type: 'error',
					title: 'Delete Failed',
					message: 'Failed to delete images. Please try again.',
					icon: '❌',
					timeout: 5
				};
				dispatch(registerSnackbarItems([errorSnackbar]));
			});
	};

	const openLightbox = (idx: number) => {
		setCurrentIndex(idx);
		setLightboxOpen(true);
	};
	const closeLightbox = () => setLightboxOpen(false);
	const showPrev = () => setCurrentIndex((ci) => (ci - 1 + images.length) % images.length);
	const showNext = () => setCurrentIndex((ci) => (ci + 1) % images.length);

	return (
		<div className="flex flex-col w-full h-full overflow-hidden bg-gradient-to-br from-white via-sage/5 to-light-sage/10">
			{/* Toast container for notifications */}
			<ToastContainer />
			
			{/* Modern header section with gradient */}
			<div className="bg-gradient-to-r from-sage/95 to-emerald-700/95 backdrop-blur-sm p-6 pb-4 flex-shrink-0 sticky top-0 z-10 border-b border-white/20">
				{/* Gallery title with modern styling */}
				<div className="flex items-center justify-start space-x-10 mb-4 ">
					<div className="flex items-center space-x-4">
						<div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
							<MaterialIcon id='photo_library' extraStyles='text-white text-xl' />
						</div>
						<div>
							<h2 className="text-2xl sm:text-3xl font-bold text-white">Trip Gallery</h2>
							<p className="text-white/80 text-sm mt-1">{images.length} memories captured</p>
						</div>
					</div>
					
					{/* Modern action buttons */}
					<div className="flex items-center space-x-3">
						<button
							onClick={handleSelectToggle}
							className={`px-4 py-2 rounded-xl flex items-center justify-center font-medium transition-all text-sm
							${isSelecting 
								? 'bg-white/20 text-white shadow-inner' 
								: 'bg-white/20 text-white hover:bg-white/30 shadow-sm'
							}`}
						>
							<MaterialIcon id={isSelecting ? 'close' : 'select_all'} extraStyles='text-sm mr-2' />
							{isSelecting ? 'Cancel' : 'Select'}
						</button>

						<button
							onClick={handleUploadClick}
							disabled={isLoading}
							className="px-4 py-2 rounded-xl flex items-center justify-center bg-white/20 text-white hover:bg-white/30 disabled:opacity-50 transition-all text-sm font-medium"
						>
							<MaterialIcon id='cloud_upload' extraStyles='text-sm mr-2' />
							Upload
						</button>
					</div>
				</div>

				{/* Selection actions bar */}
				{isSelecting && selectedIds.length > 0 && (
					<div className="flex items-center justify-between bg-white/10 backdrop-blur-sm rounded-xl p-3 mt-3">
						<div className="flex items-center space-x-4">
							<span className="text-white font-medium">
								{selectedIds.length} image{selectedIds.length !== 1 ? 's' : ''} selected
							</span>
							
							<button
								onClick={() => {
									selectedIds.forEach(id => {
										const img = images.find(img => img._id === id);
										if (img) handleDownload(img);
									});
									setSelectedIds([]);
									setIsSelecting(false);
								}}
								className="px-3 py-1.5 bg-white/20 hover:bg-white/30 text-white text-sm font-medium rounded-lg transition-colors flex items-center space-x-2"
							>
								<MaterialIcon id='download' extraStyles='text-sm' />
								<span>Download</span>
							</button>

							<button
								onClick={() => {
									if (selectedIds.length > 0) {
										handleBulkDelete();
									}
								}}
								className="px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-100 text-sm font-medium rounded-lg transition-colors flex items-center space-x-2"
							>
								<MaterialIcon id='delete' extraStyles='text-sm' />
								<span>Delete</span>
							</button>
						</div>
						
						<button
							onClick={() => {
								setSelectedIds([]);
								setIsSelecting(false);
							}}
							className="text-white/80 hover:text-white text-sm"
						>
							Clear Selection
						</button>
					</div>
				)}

				<input type="file" accept="image/*" multiple ref={fileInputRef} onChange={handleFileUpload} className="hidden" />

				{/* Show error message if any */}
				{error && (
					<div className="mt-3 rounded-xl bg-red-500/20 backdrop-blur-sm px-4 py-3 text-red-100 text-sm border border-red-500/30">
						{error}
					</div>
				)}
			</div>

			{/* Content area with modern styling */}
			<div className="flex-1 p-6 overflow-y-auto">
				{/* Loading and empty state handling */}
				{isLoading && images.length === 0 ? (
					<div className="flex flex-col items-center justify-center h-full">
						<div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-sage mb-4"></div>
						<p className="text-gray-500 text-lg">Loading your memories...</p>
					</div>
				) : images.length === 0 ? (
					<div className="flex flex-col items-center justify-center h-full">
						<div className="w-24 h-24 bg-gradient-to-br from-sage/20 to-emerald-700/20 rounded-3xl flex items-center justify-center mb-6">
							<MaterialIcon id='photo_library' extraStyles='text-4xl text-sage' />
						</div>
						<h3 className="text-2xl font-bold text-gray-700 mb-2">No photos yet</h3>
						<p className="text-gray-500 text-center max-w-md">
							Start capturing memories by uploading photos from your trip. Share them with your team to create lasting memories together.
						</p>
						<button
							onClick={handleUploadClick}
							className="mt-6 px-6 py-3 bg-gradient-to-r from-sage to-emerald-700 text-white font-medium rounded-xl hover:shadow-lg transition-all duration-200 flex items-center space-x-2"
						>
							<MaterialIcon id='add_a_photo' extraStyles='text-lg' />
							<span>Upload First Photo</span>
						</button>
					</div>
				) : (
					// Modern image grid layout
					<div className="grid gap-4 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 pb-6">
						{images.map((img, idx) => {
							const isSelected = selectedIds.includes(img._id);
							return (
								<div
									key={img._id}
									onClick={() => (isSelecting ? toggleSelectImage(img._id) : openLightbox(idx))}
									className={`relative group rounded-2xl overflow-hidden transform transition-all duration-300 cursor-pointer
									${isSelected 
										? 'ring-4 ring-sage shadow-2xl scale-105' 
										: showDeleteConfirm && imageToDeleteId === img._id
										? 'ring-4 ring-red-300 bg-red-50 shadow-2xl scale-105'
										: 'shadow-lg hover:shadow-2xl hover:scale-105'
									}`}
								>
									<img
										src={img.url}
										alt={img.title}
										className="w-full aspect-square object-cover transition-all duration-300 group-hover:brightness-110"
										loading="lazy"
									/>

									{/* Modern overlay gradient */}
									<div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

									{/* Selection indicator */}
									{isSelected && (
										<div className="absolute top-3 right-3 bg-sage text-white rounded-full w-8 h-8 flex items-center justify-center shadow-lg">
											<MaterialIcon id='check' extraStyles='text-sm' />
										</div>
									)}

									{/* Image info overlay */}
									<div className="absolute bottom-0 left-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
										{img.title && (
											<p className="text-white font-medium text-sm truncate mb-1">
												{img.title}
											</p>
										)}
										<p className="text-white/80 text-xs">
											{img.createdAt ? new Date(img.createdAt).toLocaleDateString() : ''}
										</p>
									</div>

									{/* Modern delete button */}
									{!isSelecting && (
										showDeleteConfirm && imageToDeleteId === img._id ? (
											<div className="absolute top-3 right-3 flex items-center space-x-1 z-10">
												<button
													onClick={(e) => {
														e.stopPropagation();
														handleConfirmDelete();
													}}
													className="w-8 h-8 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors flex items-center justify-center shadow-lg"
													title="Confirm delete"
												>
													<MaterialIcon id='check' extraStyles='text-sm' />
												</button>
												<button
													onClick={(e) => {
														e.stopPropagation();
														handleCancelDelete();
													}}
													className="w-8 h-8 bg-gray-300 text-gray-600 rounded-full hover:bg-gray-400 transition-colors flex items-center justify-center shadow-lg"
													title="Cancel delete"
												>
													<XIcon size={14} />
												</button>
											</div>
										) : (
											<button
												onClick={(e) => {
													e.stopPropagation();
													handleDeleteRequest(img._id);
												}}
												className="absolute top-3 right-3 w-8 h-8 bg-white/90 hover:bg-red-500 hover:text-white rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300"
												title="Delete image"
											>
												<MaterialIcon id='delete' extraStyles='text-sm' />
											</button>
										)
									)}
								</div>
							);
						})}
					</div>
				)}
			</div>

			{/* Modern lightbox modal for image preview */}
			{lightboxOpen && images.length > 0 && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md" onClick={closeLightbox}>
					{/* Image counter */}
					<div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 text-white bg-black/60 backdrop-blur-sm px-6 py-3 rounded-full text-sm z-20 border border-white/10">
						{currentIndex + 1} of {images.length}
					</div>

					{/* Navigation buttons */}
					<button
						onClick={(e) => {
							e.stopPropagation();
							showPrev();
						}}
						className="absolute left-6 text-white hover:text-sage text-5xl z-20 bg-black/30 hover:bg-black/50 backdrop-blur-sm rounded-full w-14 h-14 flex items-center justify-center transition-all duration-300 transform hover:scale-110 border border-white/20"
					>
						‹
					</button>

					<button
						onClick={(e) => {
							e.stopPropagation();
							showNext();
						}}
						className="absolute right-6 text-white hover:text-sage text-5xl z-20 bg-black/30 hover:bg-black/50 backdrop-blur-sm rounded-full w-14 h-14 flex items-center justify-center transition-all duration-300 transform hover:scale-110 border border-white/20"
					>
						›
					</button>

					{/* Main image container */}
					<div className="relative max-w-[90vw] max-h-[85vh] z-10">
						{/* Close button */}
						<button
							onClick={(e) => {
								e.stopPropagation();
								closeLightbox();
							}}
							className="absolute -top-4 -right-4 w-10 h-10 bg-black/60 hover:bg-black/80 text-white rounded-full flex items-center justify-center backdrop-blur-sm transition-all duration-300 transform hover:scale-110 border border-white/20"
						>
							<XIcon size={20} />
						</button>
						
						<img
							src={images[currentIndex]?.url}
							alt={images[currentIndex]?.title || "Gallery image"}
							className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl"
						/>
						
						{/* Image info overlay */}
						{images[currentIndex]?.title && (
							<div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6 rounded-b-2xl">
								<p className="text-white font-medium text-lg">{images[currentIndex]?.title}</p>
								{images[currentIndex]?.createdAt && (
									<p className="text-white/80 text-sm mt-1">
										{new Date(images[currentIndex]?.createdAt).toLocaleDateString()}
									</p>
								)}
							</div>
						)}
					</div>
				</div>
			)}			{/* Delete confirmation modal */}
		</div>
	);
}
