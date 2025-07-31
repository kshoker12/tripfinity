// recommendationStorage.ts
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

export interface RecommendationStorageItem {
	recommendations: ActivityRecommendation[];
	tripId: string;
	expiresAt: number;
}

const RECOMMENDATION_STORAGE_PREFIX = 'activity_recommendations_';
const RECOMMENDATION_EXPIRY_MINUTES = 60;

export const recommendationStorage = {
	/**
	 * Get the storage key for a specific trip
	 */
	getStorageKey: (tripId: string): string => {
		return `${RECOMMENDATION_STORAGE_PREFIX}${tripId}`;
	},

	/**
	 * Save recommendations to localStorage
	 */
	saveRecommendations: (tripId: string, recommendations: ActivityRecommendation[]): void => {
		const storageKey = recommendationStorage.getStorageKey(tripId);
		const expiresAt = Date.now() + (RECOMMENDATION_EXPIRY_MINUTES * 60 * 1000);
		
		const storageItem: RecommendationStorageItem = {
			recommendations,
			tripId,
			expiresAt
		};

		try {
			localStorage.setItem(storageKey, JSON.stringify(storageItem));
		} catch (error) {
			console.error('Failed to save recommendations to localStorage:', error);
		}
	},

	/**
	 * Get recommendations from localStorage
	 */
	getRecommendations: (tripId: string): ActivityRecommendation[] | null => {
		const storageKey = recommendationStorage.getStorageKey(tripId);
		
		try {
			const stored = localStorage.getItem(storageKey);
			if (!stored) return null;

			const storageItem: RecommendationStorageItem = JSON.parse(stored);
			
			// Check if expired
			if (Date.now() > storageItem.expiresAt) {
				localStorage.removeItem(storageKey);
				return null;
			}

			return storageItem.recommendations;
		} catch (error) {
			console.error('Failed to get recommendations from localStorage:', error);
			return null;
		}
	},

	/**
	 * Check if recommendations exist and are not expired
	 */
	hasValidRecommendations: (tripId: string): boolean => {
		return recommendationStorage.getRecommendations(tripId) !== null;
	},

	/**
	 * Get expiry time for recommendations
	 */
	getExpiryTime: (tripId: string): Date | null => {
		const storageKey = recommendationStorage.getStorageKey(tripId);
		
		try {
			const stored = localStorage.getItem(storageKey);
			if (!stored) return null;

			const storageItem: RecommendationStorageItem = JSON.parse(stored);
			return new Date(storageItem.expiresAt);
		} catch (error) {
			return null;
		}
	},

	/**
	 * Clear recommendations for a trip
	 */
	clearRecommendations: (tripId: string): void => {
		const storageKey = recommendationStorage.getStorageKey(tripId);
		localStorage.removeItem(storageKey);
	},

	/**
	 * Get time remaining until expiry in minutes
	 */
	getTimeRemaining: (tripId: string): number => {
		const expiryTime = recommendationStorage.getExpiryTime(tripId);
		if (!expiryTime) return 0;

		const remaining = expiryTime.getTime() - Date.now();
		return Math.max(0, Math.floor(remaining / (60 * 1000)));
	},

	/**
	 * Format time remaining as a readable string
	 */
	formatTimeRemaining: (tripId: string): string => {
		const minutes = recommendationStorage.getTimeRemaining(tripId);
		if (minutes === 0) return 'Expired';
		
		const hours = Math.floor(minutes / 60);
		const remainingMinutes = minutes % 60;
		
		if (hours > 0) {
			return `${hours}h ${remainingMinutes}m remaining`;
		}
		return `${remainingMinutes}m remaining`;
	}
}; 