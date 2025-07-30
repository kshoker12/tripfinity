import React from 'react';
import { ActivityType } from '~/types/itinerariesTypes';
import { BedIcon, UtensilsIcon, LandmarkIcon, ShoppingBagIcon, CarIcon, MapIcon } from 'lucide-react';

// Activity recommendation interface
export interface ActivityRecommendation {
	id: string;
	title: string;
	type: string;
	description: string;
	estimatedDuration: string;
	estimatedCost?: string;
	location?: string;
	bestTime?: string;
	notes?: string;
}

interface ActivityRecommendationsProps {
	recommendations: ActivityRecommendation[];
	onAddRecommendation: (recommendation: ActivityRecommendation) => void;
}

const getActivityIcon = (type: string) => {
	const typeMap: Record<string, ActivityType> = {
		'attraction': ActivityType.attraction,
		'food': ActivityType.food,
		'shopping': ActivityType.shopping,
		'excursion': ActivityType.excursion,
		'transportation': ActivityType.transportation,
		'accommodation': ActivityType.accommodation
	};
	
	const activityType = typeMap[type] || ActivityType.attraction;
	
	switch (activityType) {
		case ActivityType.accommodation:
			return <BedIcon size={16} className="sm:w-[18px] sm:h-[18px] text-sage" />;
		case ActivityType.food:
			return <UtensilsIcon size={16} className="sm:w-[18px] sm:h-[18px] text-sage" />;
		case ActivityType.attraction:
			return <LandmarkIcon size={16} className="sm:w-[18px] sm:h-[18px] text-sage" />;
		case ActivityType.shopping:
			return <ShoppingBagIcon size={16} className="sm:w-[18px] sm:h-[18px] text-sage" />;
		case ActivityType.transportation:
			return <CarIcon size={16} className="sm:w-[18px] sm:h-[18px] text-sage" />;
		case ActivityType.excursion:
			return <MapIcon size={16} className="sm:w-[18px] sm:h-[18px] text-sage" />;
		default:
			return <LandmarkIcon size={16} className="sm:w-[18px] sm:h-[18px] text-sage" />;
	}
};

export default function ActivityRecommendations({
	recommendations,
	onAddRecommendation
}: ActivityRecommendationsProps) {
	return (
		<div className="space-y-3">
			{recommendations.map((recommendation) => (
				<div key={recommendation.id} className="group bg-white rounded-xl border border-gray-200 hover:border-light-sage hover:shadow-sm transition-all duration-200">
					<div className="p-3 sm:p-4">
						<div className="flex justify-between items-start">
							<div className="flex items-start space-x-3 sm:space-x-4 flex-1 min-w-0">
								<div className="p-1.5 sm:p-2 rounded-lg bg-light-sage/60 group-hover:bg-light-sage transition-colors duration-200 flex-shrink-0">
									{getActivityIcon(recommendation.type)}
								</div>
								<div className="flex-1 min-w-0">
									<h4 className="font-medium text-gray-900 text-sm sm:text-base break-words">{recommendation.title}</h4>
									<p className="text-xs sm:text-sm text-gray-600 mt-2 break-words">{recommendation.description}</p>
									
									<div className="grid grid-cols-2 gap-2 mt-3 text-xs text-gray-500">
										<div className="flex items-center space-x-1">
											<i className="fas fa-clock text-gray-400"></i>
											<span>{recommendation.estimatedDuration}</span>
										</div>
										{recommendation.estimatedCost && (
											<div className="flex items-center space-x-1">
												<i className="fas fa-dollar-sign text-gray-400"></i>
												<span>{recommendation.estimatedCost}</span>
											</div>
										)}
										{recommendation.bestTime && (
											<div className="flex items-center space-x-1">
												<i className="fas fa-sun text-gray-400"></i>
												<span>{recommendation.bestTime}</span>
											</div>
										)}
										{recommendation.location && (
											<div className="flex items-center space-x-1">
												<i className="fas fa-map-marker-alt text-gray-400"></i>
												<span className="truncate" title={recommendation.location}>{recommendation.location}</span>
											</div>
										)}
									</div>
									
									{recommendation.notes && (
										<div className="mt-3 p-2 bg-light-sage/20 rounded-lg text-xs text-gray-700 border border-light-sage/30">
											<div className="flex items-start space-x-1">
												<i className="fas fa-info-circle mt-0.5 flex-shrink-0 text-sage"></i>
												<span>{recommendation.notes}</span>
											</div>
										</div>
									)}
								</div>
							</div>
							
							<div className="flex-shrink-0 ml-2">
								<button
									onClick={() => onAddRecommendation(recommendation)}
									className="px-3 py-1.5 bg-[#5a8f7b] hover:bg-[#4a7b69] text-white text-xs sm:text-sm rounded-full transition-colors font-medium flex items-center space-x-1"
								>
									<i className="fas fa-plus text-xs"></i>
									<span>Add</span>
								</button>
							</div>
						</div>
					</div>
				</div>
			))}
		</div>
	);
} 