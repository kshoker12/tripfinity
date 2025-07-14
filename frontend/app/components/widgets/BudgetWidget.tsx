import { motion } from 'motion/react';
import type { DashboardWidgetProps } from '~/routes/dashboard/Dashboard';
import type { DashboardWidgetSize } from '~/routes/dashboard/shared';

export default function BudgetWidget({ config }: DashboardWidgetProps) {
	function renderPreview() {
		switch (config.sizeLabel) {
			case 'small':
				return <BudgetSmallWidget />;
			case 'medium':
				return <BudgetMediumWidget />;
			case 'large':
				return <BudgetLargeWidget />;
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

export const budgetPreviewSizes: DashboardWidgetSize[] = ['small', 'medium', 'large'];

function BudgetSmallWidget() {
	return (
		<>Budget (Small)</>
	);
}

function BudgetMediumWidget() {
	return (
		<>Budget (Medium)</>
	);
}

function BudgetLargeWidget() {
	return (
		<>Budget (Large)</>
	);
}