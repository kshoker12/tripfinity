import { motion } from 'motion/react';
import type { DashboardWidgetProps } from '~/routes/dashboard/Dashboard';
import type { DashboardWidgetSize } from '~/routes/dashboard/shared';

export default function DocumentWidget({ config }: DashboardWidgetProps) {
	function renderPreview() {
		switch (config.sizeLabel) {
			case 'small':
				return <DocumentSmallWidget />;
			case 'medium':
				return <DocumentMediumWidget />;
			case 'large':
				return <DocumentLargeWidget />;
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

export const documentPreviewSizes: DashboardWidgetSize[] = ['small', 'medium', 'large'];

function DocumentSmallWidget() {
	return (
		<>Document (Small)</>
	);
}

function DocumentMediumWidget() {
	return (
		<>Document (Medium)</>
	);
}

function DocumentLargeWidget() {
	return (
		<>Document (Large)</>
	);
}