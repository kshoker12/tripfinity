import { motion } from 'motion/react';
import type { DashboardWidgetProps } from '~/routes/Dashboard';
import { dashboardWidgetTypes, type DashboardWidgetSize } from '~/components/dashboard/shared';
import { ItineraryPreviewLarge } from '../modals/itineraries/previews/ItineraryPreviewLarge';
import { ItineraryPreviewMedium } from '../modals/itineraries/previews/ItineraryPreviewMedium';
import { ItineraryPreviewSmall } from '../modals/itineraries/previews/ItineraryPreviewSmall';

export const itinerariesPreviewSizes: DashboardWidgetSize[] = ['small', 'medium', 'large'];

export default function ItinerariesWidget({ config }: DashboardWidgetProps) {
	function renderPreview() {
		switch (config.sizeLabel) {
			case 'small':
				return <ItineraryPreviewSmall />;
			case 'medium':
				return <ItineraryPreviewMedium />;
			case 'large':
				return <ItineraryPreviewLarge />;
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
