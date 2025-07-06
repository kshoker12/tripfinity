// models/GalleryImage.ts
import { Schema, model, Types } from 'mongoose';

const galleryImageSchema = new Schema(
	{
		trip_id: {
			type: Types.ObjectId,
			ref: 'Trip',
			required: true,
		},
		user_id: {
			type: Types.ObjectId,
			ref: 'User',
			required: true,
		},
		url: {
			type: String,
			required: true,
		},
		title: {
			type: String,
			required: false,
		},
	},
	{
		timestamps: true,
	}
);

export default model('GalleryImage', galleryImageSchema);
