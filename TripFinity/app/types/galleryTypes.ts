export interface GalleryImage {
	id: string;
	url: string;
	title?: string;
	// add later
}

export interface GalleryState {
	images: GalleryImage[];
	loading: boolean;
	error: string | null;
}
