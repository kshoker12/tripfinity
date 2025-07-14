import type { DashboardWidgetProps } from '~/routes/dashboard/Dashboard';

export default function MapWidget({ config }: DashboardWidgetProps) {
	return (
		<div className="flex-row-center space-x-4 size-full rounded-[inherit] control-shadow p-2
			bg-[linear-gradient(270deg,hsla(141,81%,87%,1)_0%,hsla(41,88%,75%,1)_50%,hsla(358,82%,71%,1)_100%)]"
		>
			<i className="fas fa-solid fa-map text-4xl text-white" />
			<span className="text-3xl font-bold text-white">Map</span>
		</div>
	);
}
