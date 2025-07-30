import { motion } from 'motion/react';
import { useContext, useEffect } from 'react';
import { DashboardContentContext } from "~/components/dashboard/contexts/DashboardContentContext";
import type { DashboardWidgetSize } from '~/components/dashboard/shared';
import ContentCarousel from '~/components/shared/ContentCarousel';
import type { DashboardWidgetProps } from '~/routes/Dashboard';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectAllImages, selectGalleryLoading } from '~/store/selectors/gallerySelectors';
import { fetchGalleryImages } from '~/store/slices/gallerySlice';
import type { GalleryImage } from '~/types/galleryTypes';
import MaterialIcon from '../shared/MaterialIcon';

export const galleryPreviewSizes: DashboardWidgetSize[] = ['small', 'medium', 'large'];

export default function GalleryWidget({ config }: DashboardWidgetProps) {
	const dispatch = useAppDispatch();
	const images = useAppSelector(selectAllImages);
	const isLoading = useAppSelector(selectGalleryLoading);
	const { setSelectedWidget } = useContext(DashboardContentContext)!;
	
	// Function to open the Gallery modal
	const openGalleryModal = () => {
		setSelectedWidget('Gallery');
	};
	
	// Fetch gallery images when widget loads
	useEffect(() => {
		dispatch(fetchGalleryImages());
	}, [dispatch]);
	
	function renderPreview() {
		switch (config.sizeLabel) {
			case 'small':
				return <GallerySmallWidget images={images} isLoading={isLoading} openModal={openGalleryModal} />;
			case 'medium':
				return <GalleryMediumWidget images={images} isLoading={isLoading} openModal={openGalleryModal} />;
			case 'large':
				return <GalleryLargeWidget images={images} isLoading={isLoading} openModal={openGalleryModal} />;
		}
	}

	return (
		<motion.div className="flex-row-center size-full"
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			exit={{ opacity: 0 }}
		>
			{renderPreview()}
		</motion.div>
	);
}

// Common props for all gallery widget sizes
type GalleryWidgetSizeProps = {
	images: GalleryImage[];
	isLoading: boolean;
	openModal: () => void; // Function to open the Gallery modal
};

// Default placeholder when no images are available
const EmptyGalleryState = () => (
	<div className="flex-column gap-1 items-center justify-center size-full text-gray-500 p-2 sm:p-4">
		<MaterialIcon id='photo_library' extraStyles='text-2xl sm:text-3xl lg:text-4xl mb-1 sm:mb-2' />
		<p className="text-xs sm:text-sm lg:text-base">No images</p>
	</div>
);

// Loading placeholder
const LoadingGalleryState = () => (
	<div className="flex items-center justify-center size-full p-2 sm:p-4">
		<div className="animate-spin rounded-full h-8 w-8 sm:h-10 sm:w-10 lg:h-12 lg:w-12 border-t-2 border-b-2 border-primary"></div>
	</div>
);

function GallerySmallWidget({ images, isLoading, openModal }: GalleryWidgetSizeProps) {
	if (isLoading) return <LoadingGalleryState />;
	if (!images.length) return <EmptyGalleryState />;
	
	// Simple image elements without download button
	const imageElements = images.map(image => (
		<div key={image._id} className="relative group flex items-center justify-center size-full bg-gray-200 overflow-hidden rounded-lg sm:rounded-xl">
			<img 
				src={image.url} 
				alt={image.title || "Gallery image"} 
				className="object-cover size-full w-full h-full cursor-pointer"
			/>
		</div>
	));
	
	return (
		<div className="size-full overflow-hidden rounded-lg sm:rounded-xl">
			{/* The carousel with onContentClick to open modal */}
			<ContentCarousel 
				autoAdvance={true} 
				autoAdvanceInterval={5000} 
				pauseOnHover={true}
				onContentClick={openModal}
			>
				{imageElements}
			</ContentCarousel>
		</div>
	);
}

function GalleryMediumWidget({ images, isLoading, openModal }: GalleryWidgetSizeProps) {
	if (isLoading) return <LoadingGalleryState />;
	if (!images.length) return <EmptyGalleryState />;
	
	// Simple image elements without download button
	const imageElements = images.map(image => (
		<div key={image._id} className="relative group flex items-center justify-center size-full bg-gray-200 overflow-hidden rounded-lg sm:rounded-xl">
			<img 
				src={image.url} 
				alt={image.title || "Gallery image"} 
				className="object-cover size-full w-full h-full cursor-pointer"
			/>
		</div>
	));
	
	return (
		<div className="size-full overflow-hidden rounded-lg sm:rounded-xl">
			{/* The carousel with onContentClick to open modal */}
			<ContentCarousel 
				autoAdvance={true} 
				autoAdvanceInterval={4000} 
				pauseOnHover={true}
				onContentClick={openModal}
			>
				{imageElements}
			</ContentCarousel>
		</div>
	);
}

function GalleryLargeWidget({ images, isLoading, openModal }: GalleryWidgetSizeProps) {
	if (isLoading) return <LoadingGalleryState />;
	if (!images.length) return <EmptyGalleryState />;
	
	// Simple image elements without download button
	const imageElements = images.map(image => (
		<div key={image._id} className="relative group flex items-center justify-center size-full bg-gray-200 overflow-hidden rounded-lg sm:rounded-xl">
			<img 
				src={image.url} 
				alt={image.title || "Gallery image"} 
				className="object-cover size-full w-full h-full cursor-pointer"
			/>
		</div>
	));
	
	return (
		<div className="size-full overflow-hidden rounded-lg sm:rounded-xl">
			{/* The carousel with onContentClick to open modal */}
			<ContentCarousel 
				autoAdvance={true} 
				autoAdvanceInterval={3000} 
				pauseOnHover={true}
				onContentClick={openModal}
			>
				{imageElements}
			</ContentCarousel>
		</div>
	);
}
