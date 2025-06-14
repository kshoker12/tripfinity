import React from 'react';
import { BedIcon, UtensilsIcon, LandmarkIcon, ShoppingBagIcon, CarIcon, MapIcon, MoreVerticalIcon } from 'lucide-react';
export const ActivityItem = ({ activity }) => {
	const getActivityIcon = (type) => {
		const commonClasses = 'text-sage';
		switch (type) {
			case 'accommodation':
				return <BedIcon size={18} className={commonClasses} />;
			case 'food':
				return <UtensilsIcon size={18} className={commonClasses} />;
			case 'attraction':
				return <LandmarkIcon size={18} className={commonClasses} />;
			case 'shopping':
				return <ShoppingBagIcon size={18} className={commonClasses} />;
			case 'transportation':
				return <CarIcon size={18} className={commonClasses} />;
			case 'excursion':
				return <MapIcon size={18} className={commonClasses} />;
			default:
				return <LandmarkIcon size={18} className={commonClasses} />;
		}
	};
	return (
		<div className="group bg-white rounded-xl border border-gray-200 hover:border-light-sage hover:shadow-sm transition-all duration-200">
			<div className="p-4">
				<div className="flex justify-between items-start">
					<div className="flex items-start space-x-4">
						<div className="p-2 bg-light-sage/60 rounded-lg group-hover:bg-light-sage transition-colors duration-200">{getActivityIcon(activity.type)}</div>
						<div>
							<h4 className="font-medium text-gray-900">{activity.title}</h4>
							<p className="text-sm text-gray-500 mt-0.5">{activity.time}</p>
							{activity.notes && <p className="text-sm text-gray-600 mt-2">{activity.notes}</p>}
						</div>
					</div>
					<button className="p-1.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
						<MoreVerticalIcon size={16} />
					</button>
				</div>
			</div>
		</div>
	);
};
