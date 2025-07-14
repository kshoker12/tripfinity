import type { DashboardWidgetProps } from '~/routes/dashboard/Dashboard';

export default function BudgetWidget({ config }: DashboardWidgetProps) {
	return (
		<div className="flex-row-center space-x-4 size-full p-2
			bg-gradient-to-r from-blue-500 via-teal-400 to-green-300"
		>
			<i className="fas fa-coins text-4xl text-white" />
			<span className="text-3xl font-bold text-white">Budget</span>
		</div>
	);
}
