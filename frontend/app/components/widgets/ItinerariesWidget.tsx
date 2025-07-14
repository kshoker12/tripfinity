import type { DashboardWidgetProps } from '~/routes/dashboard/Dashboard';

export default function ItinerariesWidget({ config }: DashboardWidgetProps) {
	return (
		<div className="flex-row-center space-x-4 size-full rounded-[inherit] control-shadow p-2
			bg-gradient-to-r from-yellow-400 to-lime-400"
		>
			<i className="fas fa-calendar-days text-4xl text-white" />
			<span className="text-3xl font-bold text-white">Itineraries</span>
		</div>
	);
}
