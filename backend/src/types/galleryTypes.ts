// types/GalleryImage.ts
import { Types } from 'mongoose';

export interface GalleryImage {
	_id: Types.ObjectId;
	trip_id: Types.ObjectId;
	user_id: Types.ObjectId;
	url: string;
	title?: string;
	createdAt?: Date;
	updatedAt?: Date;
}
