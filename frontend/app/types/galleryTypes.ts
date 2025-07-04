export interface GalleryImage {
	_id: string;
	trip_id: string;
	user_id: string;
	url: string;
	title?: string;
	createdAt?: string;
	updatedAt?: string;
}

export interface GalleryState {
	images: GalleryImage[];
	loading: boolean;
	error: string | null;
}
