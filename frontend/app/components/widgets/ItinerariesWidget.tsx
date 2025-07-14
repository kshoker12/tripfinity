import { motion } from 'motion/react';
import type { DashboardWidgetProps } from '~/routes/dashboard/Dashboard';
import type { DashboardWidgetSize } from '~/routes/dashboard/shared';

export default function ItinerariesWidget({ config }: DashboardWidgetProps) {
	function renderPreview() {
		switch (config.sizeLabel) {
			case 'small':
				return <ItinerariesSmallWidget />;
			case 'medium':
				return <ItinerariesMediumWidget />;
			case 'large':
				return <ItinerariesLargeWidget />;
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

export const itinerariesPreviewSizes: DashboardWidgetSize[] = ['small', 'medium', 'large'];

function ItinerariesSmallWidget() {
	return (
		<>Itineraries (Small)</>
	);
}

function ItinerariesMediumWidget() {
	return (
		<>Itineraries (Medium)</>
	);
}

function ItinerariesLargeWidget() {
	return (
		<>Itineraries (Large)</>
	);
}
