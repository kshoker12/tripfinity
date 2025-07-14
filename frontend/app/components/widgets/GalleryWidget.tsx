import type { DashboardWidgetProps } from '~/routes/dashboard/Dashboard';

export default function GalleryWidget({ config }: DashboardWidgetProps) {
	return (
		<div className="flex-row-center space-x-4 size-full rounded-[inherit] control-shadow p-2
			bg-gradient-to-br from-purple-600 via-pink-400 to-blue-700"
		>
			<i className="fas fa-image text-4xl text-white" />
			<span className="text-3xl font-bold text-white">Gallery</span>
		</div>
	);
}
