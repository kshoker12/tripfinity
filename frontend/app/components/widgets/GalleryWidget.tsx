import { motion } from 'motion/react';
import { useEffect, useContext } from 'react';
import type { DashboardWidgetProps } from '~/routes/dashboard/Dashboard';
import type { DashboardWidgetSize } from '~/routes/dashboard/shared';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectAllImages, selectGalleryLoading } from '~/store/selectors/gallerySelectors';
import { fetchGalleryImages } from '~/store/slices/gallerySlice';
import ContentCarousel from '~/components/shared/ContentCarousel';
import type { GalleryImage } from '~/types/galleryTypes';
import { DashboardContext } from "~/routes/dashboard/DashboardContext";

export default function GalleryWidget({ config }: DashboardWidgetProps) {
	const dispatch = useAppDispatch();
	const images = useAppSelector(selectAllImages);
	const isLoading = useAppSelector(selectGalleryLoading);
	const { setSelectedWidget } = useContext(DashboardContext)!;
	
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
		<motion.div className="flex-row-center size-full p-2"
			initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
		>
			{renderPreview()}
		</motion.div>
	);
}

export const galleryPreviewSizes: DashboardWidgetSize[] = ['small', 'medium', 'large'];

// Common props for all gallery widget sizes
type GalleryWidgetSizeProps = {
	images: GalleryImage[];
	isLoading: boolean;
	openModal: () => void; // Function to open the Gallery modal
};

// Default placeholder when no images are available
const EmptyGalleryState = () => (
	<div className="flex flex-col items-center justify-center size-full text-gray-500">
		<span className="material-icons text-4xl mb-2">photo_library</span>
		<p>No images</p>
	</div>
);

// Loading placeholder
const LoadingGalleryState = () => (
	<div className="flex items-center justify-center size-full">
		<div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
	</div>
);

function GallerySmallWidget({ images, isLoading, openModal }: GalleryWidgetSizeProps) {
	if (isLoading) return <LoadingGalleryState />;
	if (!images.length) return <EmptyGalleryState />;
	
	// Simple image elements without click handlers
	const imageElements = images.map(image => (
		<div key={image._id} className="flex items-center justify-center size-full bg-gray-200 rounded-lg overflow-hidden">
			<img 
				src={image.url} 
				alt={image.title || "Gallery image"} 
				className="object-cover size-full cursor-pointer"
			/>
		</div>
	));
	
	return (
		<div className="size-full rounded-lg overflow-hidden">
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
	
	// Simple image elements without click handlers
	const imageElements = images.map(image => (
		<div key={image._id} className="flex items-center justify-center size-full bg-gray-200 rounded-lg overflow-hidden">
			<img 
				src={image.url} 
				alt={image.title || "Gallery image"} 
				className="object-cover size-full cursor-pointer"
			/>
		</div>
	));
	
	return (
		<div className="size-full rounded-lg overflow-hidden">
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
	
	// Simple image elements without click handlers
	const imageElements = images.map(image => (
		<div key={image._id} className="flex items-center justify-center size-full bg-gray-200 rounded-lg overflow-hidden">
			<img 
				src={image.url} 
				alt={image.title || "Gallery image"} 
				className="object-cover size-full cursor-pointer"
			/>
		</div>
	));
	
	return (
		<div className="size-full rounded-lg overflow-hidden">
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
