import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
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
	onAddRecommendation: (recommendation: ActivityRecommendation | {id: number, content: string}) => void;
	isLoading?: boolean;
	streamingContent?: string;
	expectedRecommendations?: number;
	streamingCards?: Array<{id: number, content: string}>;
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
	onAddRecommendation,
	isLoading = false,
	streamingContent = '',
	expectedRecommendations = 5,
	streamingCards = []
}: ActivityRecommendationsProps) {
	// Create placeholder cards for loading state
	const placeholderCards = useMemo(() => {
		return Array.from({ length: expectedRecommendations }, (_, i) => ({
			id: `placeholder-${i}`,
			title: '',
			type: 'attraction',
			description: '',
			estimatedDuration: '',
			estimatedCost: '',
			location: '',
			bestTime: '',
			notes: ''
		}));
	}, [expectedRecommendations]);

	// Determine which recommendations to show
	// Show streaming cards when loading (with skeleton fallback), or static recommendations when not loading
	const cardsToShow = isLoading 
		? (streamingCards.length > 0 ? streamingCards : placeholderCards) 
		: (streamingCards.length > 0 ? streamingCards : recommendations);
	


	return (
		<div className="space-y-3">
			{/* Loading State Header */}
			{isLoading && (
				<motion.div 
					initial={{ opacity: 0, y: -10 }}
					animate={{ opacity: 1, y: 0 }}
					className="text-center py-4"
				>
					<h3 className="text-lg font-semibold text-gray-700 mb-2">Generating recommendations...</h3>
					<p className="text-gray-500 text-sm">Creating personalized activities for your trip...</p>
				</motion.div>
			)}

			{/* Recommendations Grid */}
			<AnimatePresence>
				{cardsToShow.map((recommendation, index) => (
					<motion.div
						key={recommendation.id || `card-${index}`}
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: index * 0.1 }}
						className="group bg-white rounded-xl border border-gray-200 hover:border-light-sage hover:shadow-sm transition-all duration-200"
					>
						<div className="p-3 sm:p-4">
							<div className="flex justify-between items-start">
								<div className="flex items-start space-x-3 sm:space-x-4 flex-1 min-w-0">
									<div className="p-1.5 sm:p-2 rounded-lg bg-light-sage/60 group-hover:bg-light-sage transition-colors duration-200 flex-shrink-0">
										{/* Show correct icon based on recommendation type */}
										{'content' in recommendation 
											? getActivityIcon('attraction') // For streaming cards, default to attraction
											: getActivityIcon(recommendation.type) // For static recommendations, use actual type
										}
									</div>
									<div className="flex-1 min-w-0">
										{/* Check if this is a streaming card with content */}
										{'content' in recommendation && recommendation.content ? (
											/* Streaming Content - Render markdown */
											<div className="prose prose-sm max-w-none text-gray-700">
												<ReactMarkdown
													components={{
														h2: ({children}) => <h2 className="text-lg font-bold text-gray-800 mb-3 mt-0">{children}</h2>,
														h3: ({children}) => <h3 className="text-base font-bold text-gray-800 mb-2 mt-0 border-b border-gray-300 pb-1">{children}</h3>,
														p: ({children}) => <p className="text-gray-700 mb-2 leading-relaxed text-sm">{children}</p>,
														strong: ({children}) => <strong className="font-semibold text-gray-800">{children}</strong>,
														em: ({children}) => <em className="italic text-gray-600">{children}</em>,
														ul: ({children}) => <ul className="list-disc list-inside mb-2 text-gray-700 space-y-1 text-sm">{children}</ul>,
														ol: ({children}) => <ol className="list-decimal list-inside mb-2 text-gray-700 space-y-1 text-sm">{children}</ol>,
														li: ({children}) => <li className="mb-1 text-sm">{children}</li>
													}}
												>
													{recommendation.content}
												</ReactMarkdown>
											</div>
										) : isLoading ? (
											/* Skeleton Loading */
											<div className="animate-pulse">
												<div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
												<div className="h-3 bg-gray-300 rounded w-full mb-3"></div>
												<div className="h-3 bg-gray-300 rounded w-5/6 mb-2"></div>
												<div className="grid grid-cols-2 gap-2 mt-3">
													<div className="h-3 bg-gray-300 rounded w-1/2"></div>
													<div className="h-3 bg-gray-300 rounded w-1/3"></div>
												</div>
											</div>
										) : (
											/* Static Content */
											<>
												<h4 className="font-medium text-gray-900 text-sm sm:text-base break-words">{recommendation.title}</h4>
												<p className="text-xs sm:text-sm text-gray-600 mt-2 break-words">{recommendation.description}</p>
												
												<div className="grid grid-cols-2 gap-2 mt-3 text-xs text-gray-500">
													<div className="flex items-center space-x-1">
														<i className="fas fa-clock text-gray-400"></i>
														<span>{recommendation.estimatedDuration}</span>
													</div>
													{recommendation.estimatedCost && (
														<div className="flex items-center space-x-1">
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
											</>
										)}
									</div>
								</div>
								
								{/* Show Add button only when there's content */}
								{'content' in recommendation && recommendation.content ? (
									<div className="flex-shrink-0 ml-2">
										<button
											onClick={() => onAddRecommendation(recommendation)}
											className="px-3 py-1.5 bg-[#5a8f7b] hover:bg-[#4a7b69] text-white text-xs sm:text-sm rounded-full transition-colors font-medium flex items-center space-x-1"
										>
											<i className="fas fa-plus text-xs"></i>
											<span>Add</span>
										</button>
									</div>
								) : !isLoading && 'title' in recommendation && recommendation.title ? (
									<div className="flex-shrink-0 ml-2">
										<button
											onClick={() => onAddRecommendation(recommendation)}
											className="px-3 py-1.5 bg-[#5a8f7b] hover:bg-[#4a7b69] text-white text-xs sm:text-sm rounded-full transition-colors font-medium flex items-center space-x-1"
										>
											<i className="fas fa-plus text-xs"></i>
											<span>Add</span>
										</button>
									</div>
								) : null}
							</div>
						</div>
					</motion.div>
				))}
			</AnimatePresence>
		</div>
	);
} 