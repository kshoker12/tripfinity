import React, { useState, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import { selectAllImages, selectGalleryLoading, selectGalleryError } from '~/store/selectors/gallerySelectors';
import { selectUserProfile } from '~/store/selectors/userSelector';
import { deleteGalleryImages, initGalleryImages } from '~/store/slices/gallerySlice';
import type { GalleryImage } from '~/types/galleryTypes';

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
	const userId = useAppSelector(selectUserProfile)!._id;
	const tripId = useAppSelector(selectTrip)!._id;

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
		const imagesData: Partial<GalleryImage>[] = [];

		const imageReadPromises: Promise<string>[] = [];
		for (const file of Array.from(files)) {
			const fileURL = URL.createObjectURL(file);
			const date = new Date().toISOString();
			imageReadPromises.push(readFileAsText(file));
			const imageData: Partial<GalleryImage> = {
				url: fileURL,
				title: file.name,
				user_id: userId,
				trip_id: tripId,
				createdAt: date,
				updatedAt: date,
			}
			imagesData.push(imageData);
		}
		const imageReps = (await Promise.allSettled(imageReadPromises))
			.flatMap((imageRep) => imageRep.status === "fulfilled" ? imageRep.value : []);
		const imagesDataWithReps = imageReps.map((imageRep, index) => ({
			...imagesData[index],
			url: imageRep
		}));
		dispatch(initGalleryImages(imagesDataWithReps));
		fileInputRef.current!.value = '';
	};

	const handleSelectToggle = () => {
		setIsSelecting((s) => !s);
		if (isSelecting) setSelectedIds([]);
	};
	const toggleSelectImage = (id: string) => {
		if (!isSelecting) return;
		setSelectedIds((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
	};
	const handleBulkDelete = () => {
		dispatch(deleteGalleryImages(selectedIds));
		setSelectedIds([]);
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
			{/* Fixed header section */}
			<div className="bg-white p-4 sm:p-5 pb-3 flex-shrink-0 sticky top-0 z-10">
				{/* ——— Title ——— */}
				<h2 className="text-xl sm:text-2xl font-extrabold mb-3">My Trip Gallery</h2>

				{/* ——— Action Buttons ——— */}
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
							}} 
							className="h-9 px-4 rounded-md flex items-center justify-center bg-white text-blue-600 shadow-sm hover:bg-blue-50 transition-all text-sm"
						>
							Download
						</button>
						
						<button 
							onClick={handleBulkDelete} 
							className="h-9 px-4 rounded-md flex items-center justify-center bg-white text-red-600 shadow-sm hover:bg-red-50 transition-all text-sm"
						>
							Delete
						</button>
					</>
				)}
			</div>

			<input type="file" accept="image/*" multiple ref={fileInputRef} onChange={handleFileUpload} className="hidden" />

				{/* ——— Error State ——— */}
				{error && <div className="rounded-lg bg-red-50 px-3 sm:px-4 py-2 text-red-600 text-xs sm:text-sm lg:text-base mt-2">{error}</div>}
			</div>
			
			{/* Content area */}
			<div className="flex-1 p-4 sm:p-5 pt-3 overflow-y-auto">
				{/* ——— Loading / Empty States ——— */}
				{isLoading && images.length === 0 ? (
				<div className="flex items-center justify-center h-full">
					<p className="text-center text-gray-500 text-sm sm:text-base lg:text-lg">Loading images…</p>
				</div>
			) : images.length === 0 ? (
				<div className="flex items-center justify-center h-full">
					<p className="text-center text-gray-500 text-sm sm:text-base lg:text-lg">No images yet.</p>
				</div>
			) : (
				/* ——— Image Grid with Improved Layout ——— */
				<div className="grid gap-2 sm:gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 pb-4">
				
					{images.map((img, idx) => {
						const isSelected = selectedIds.includes(img._id);
						return (
							<div
								key={img._id}
								onClick={() => (isSelecting ? toggleSelectImage(img._id) : openLightbox(idx))}
								className={`relative group rounded-lg overflow-hidden transform transition-all
                  ${isSelected ? 'ring-2 ring-blue-500 shadow-inner' : 'shadow-md hover:shadow-lg'}`}
							>
								<img 
									src={img.url} 
									alt={img.title} 
									className="w-full aspect-square object-cover rounded-lg transition-opacity duration-200" 
									loading="lazy"
								/>
								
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
											dispatch(deleteGalleryImages([img._id]));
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

			{/* ——— Improved Lightbox with Download Button ——— */}
			{lightboxOpen && images.length > 0 && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-90" onClick={closeLightbox}>
					{/* Close button */}
					<button
						onClick={(e) => {
							e.stopPropagation();
							closeLightbox();
						}}
						className="absolute top-4 right-4 text-white hover:text-gray-300 text-2xl z-20 bg-black/30 rounded-full w-10 h-10 flex items-center justify-center transition-colors"
					>
						✖
					</button>

					{/* Image counter */}
					<div className="absolute top-4 left-4 text-white bg-black/40 px-3 py-1 rounded-full text-sm">
						{currentIndex + 1} / {images.length}
					</div>

					{/* Previous button */}
					<button
						onClick={(e) => {
							e.stopPropagation();
							showPrev();
						}}
						className="absolute left-2 sm:left-6 text-white hover:text-gray-300 text-4xl sm:text-5xl z-20 bg-black/20 rounded-full w-12 h-12 flex items-center justify-center transition-colors"
					>
						‹
					</button>

					{/* Image container */}
					<div className="max-w-[90vw] max-h-[85vh] px-4">
						<img 
							src={images[currentIndex].url} 
							alt={images[currentIndex].title || ''} 
							className="max-h-[75vh] rounded-lg mx-auto object-contain shadow-2xl" 
						/>
						
						{/* Image info and actions */}
						<div className="flex justify-between items-center mt-4 bg-black/30 rounded-lg p-3 backdrop-blur-sm">
							<div className="text-white text-sm sm:text-base truncate max-w-[50%]">
								{images[currentIndex].title || 'Untitled Image'}
							</div>
							
							<button
								onClick={(e) => {
									e.stopPropagation();
									handleDownload(images[currentIndex]);
								}}
								className="bg-white/90 text-blue-600 rounded-md px-4 py-2 hover:bg-white transition-colors duration-200 flex items-center gap-2 text-sm font-medium"
								title="Download image"
							>
								Download
							</button>
						</div>
					</div>

					{/* Next button */}
					<button
						onClick={(e) => {
							e.stopPropagation();
							showNext();
						}}
						className="absolute right-2 sm:right-6 text-white hover:text-gray-300 text-4xl sm:text-5xl z-20 bg-black/20 rounded-full w-12 h-12 flex items-center justify-center transition-colors"
					>
						›
					</button>
				</div>
			)}
		</div>
	</div>
	);
}
