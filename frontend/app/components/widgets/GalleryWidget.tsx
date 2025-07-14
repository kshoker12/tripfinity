import { motion } from 'motion/react';
import type { DashboardWidgetProps } from '~/routes/dashboard/Dashboard';
import type { DashboardWidgetSize } from '~/routes/dashboard/shared';

export default function GalleryWidget({ config }: DashboardWidgetProps) {
	function renderPreview() {
		switch (config.sizeLabel) {
			case 'small':
				return <GallerySmallWidget />;
			case 'medium':
				return <GalleryMediumWidget />;
			case 'large':
				return <GalleryLargeWidget />;
		}
	}

	return (
		<motion.div className="flex-row-center space-x-4 size-full p-2"
			initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
		>
			{renderPreview()}
		</motion.div>
	);
}

export const galleryPreviewSizes: DashboardWidgetSize[] = ['small', 'medium', 'large'];

function GallerySmallWidget() {
	return (
		<>Gallery (Small)</>
	);
}

function GalleryMediumWidget() {
	return (
		<>Gallery (Medium)</>
	);
}

function GalleryLargeWidget() {
	return (
		<>Gallery (Large)</>
	);
}
