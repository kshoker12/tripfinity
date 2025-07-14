import type { DashboardWidgetProps } from '~/routes/dashboard/Dashboard';

export default function DocumentWidget({ config }: DashboardWidgetProps) {
	return (
		<div className="flex-row-center space-x-4 size-full rounded-[inherit] control-shadow p-2
			bg-gradient-to-r from-orange-600 via-amber-400 to-orange-200"
		>
			<i className="fas fa-file-invoice text-4xl text-white" />
			<span className="text-3xl font-bold text-white">Document</span>
		</div>
	);
}
