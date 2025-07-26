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
		<div className="space-y-4 sm:space-y-6 lg:space-y-8 p-4 sm:p-6 lg:p-8 min-w-0 sm:min-w-[30rem] lg:min-w-[50rem] min-h-[20rem] sm:min-h-[25rem] lg:min-h-[35rem]">
			{/* ——— Title ——— */}
			<h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold">My Trip Gallery</h2>

			{/* ——— Action Buttons ——— */}
			<div className="flex flex-wrap gap-2 sm:gap-3 lg:gap-4">
				<button
					onClick={handleSelectToggle}
					className={`h-8 sm:h-10 lg:h-12 px-3 sm:px-4 lg:px-6 rounded-full flex items-center justify-center font-medium transition-shadow text-xs sm:text-sm lg:text-base
            ${isSelecting ? 'bg-gray-100 text-gray-800 shadow-inner' : 'bg-white text-blue-600 control-shadow hover:opacity-60 ease-in-out duration-300'}`}
				>
					{isSelecting ? 'Cancel Select' : 'Select'}
				</button>

				<button
					onClick={handleUploadClick}
					disabled={isLoading}
					className="h-8 sm:h-10 lg:h-12 px-3 sm:px-4 lg:px-6 rounded-full flex items-center justify-center bg-white text-green-600 control-shadow hover:opacity-60 ease-in-out duration-300 disabled:opacity-50 transition-shadow text-xs sm:text-sm lg:text-base"
				>
					Upload
				</button>

				{isSelecting && selectedIds.length > 0 && (
					<button onClick={handleBulkDelete} className="h-8 sm:h-10 lg:h-12 px-3 sm:px-4 lg:px-6 rounded-full flex items-center justify-center bg-white text-red-600 shadow-lg hover:shadow-xl transition-shadow text-xs sm:text-sm lg:text-base">
						Delete ({selectedIds.length})
					</button>
				)}
			</div>

			<input type="file" accept="image/*" multiple ref={fileInputRef} onChange={handleFileUpload} className="hidden" />

			{/* ——— Error / Empty / Loading States ——— */}
			{error && <div className="rounded-lg bg-red-50 px-3 sm:px-4 py-2 text-red-600 text-xs sm:text-sm lg:text-base">{error}</div>}

			{isLoading && images.length === 0 ? (
				<p className="text-center text-gray-500 text-sm sm:text-base lg:text-lg">Loading images…</p>
			) : images.length === 0 ? (
				<p className="text-center text-gray-500 text-sm sm:text-base lg:text-lg">No images yet.</p>
			) : (
				/* ——— Image Grid ——— */
				<div className="grid max-h-[600px] sm:max-h-[700px] lg:max-h-[800px] xl:max-h-[900px] gap-2 sm:gap-3 lg:gap-4 overflow-y-auto hide-scrollbar grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
					{images.map((img, idx) => {
						const isSelected = selectedIds.includes(img._id);
						return (
							<div
								key={img._id}
								onClick={() => (isSelecting ? toggleSelectImage(img._id) : openLightbox(idx))}
								className={`relative group rounded-lg overflow-hidden transform transition-all
                  ${isSelected ? 'ring-2 sm:ring-3 lg:ring-4 ring-blue-500 shadow-inner' : 'shadow-lg hover:scale-105'}`}
							>
								<img src={img.url} alt={img.title} className="w-full aspect-square object-cover rounded-lg transition-transform duration-200 transform hover:scale-105" />

								<button
									onClick={(e) => {
										e.stopPropagation();
										dispatch(deleteGalleryImages([img._id]));
										if (isSelected) {
											setSelectedIds((p) => p.filter((x) => x !== img._id));
										}
									}}
									className="absolute top-1 sm:top-2 right-1 sm:right-2 rounded-full bg-white p-1 shadow opacity-0 group-hover:opacity-100 transition-opacity text-xs sm:text-sm"
								>
									❌
								</button>
							</div>
						);
					})}
				</div>
			)}

			{/* ——— Lightbox (unchanged) ——— */}
			{lightboxOpen && images.length > 0 && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80 p-2 sm:p-4" onClick={closeLightbox}>
					{/* <button
						onClick={(e) => {
							e.stopPropagation();
							closeLightbox();
						}}
						className="absolute top-4 right-4 text-white text-3xl"
					>
						✖
					</button> */}

					<button
						onClick={(e) => {
							e.stopPropagation();
							showPrev();
						}}
						className="absolute left-2 sm:left-4 text-white text-2xl sm:text-3xl lg:text-4xl"
					>
						‹
					</button>

					<div className="max-w-full max-h-full px-2 sm:px-4">
						<img src={images[currentIndex].url} alt={images[currentIndex].title || ''} className="max-h-[60vh] sm:max-h-[70vh] lg:max-h-[80vh] rounded-lg mx-auto" />
						{images[currentIndex].title && <p className="text-white text-center mt-2 text-xs sm:text-sm lg:text-base">{images[currentIndex].title}</p>}
					</div>

					<button
						onClick={(e) => {
							e.stopPropagation();
							showNext();
						}}
						className="absolute right-2 sm:right-4 text-white text-2xl sm:text-3xl lg:text-4xl"
					>
						›
					</button>
				</div>
			)}
		</div>
	);
}
