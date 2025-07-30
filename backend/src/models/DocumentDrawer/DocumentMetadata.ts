import { Schema, model, Types } from 'mongoose';

const documentSchema = new Schema({
	trip_id: {
		type: Types.ObjectId,
		ref: 'Trip',
		required: true,
	},
	user_id: {
		type: Types.ObjectId,
		ref: 'User',
		required: false,
	},
	name: {
		type: String,
		required: true,
	},
	size: {
		type: Number,
		required: true,
	},
	data_ref: {
		type: Types.ObjectId,
		ref: "DocumentData",
		required: true,
	},
	aspectRatio: {
		type: Number,
		required: false,
	},
	type: {
		type: String,
		required: true,
	},
	kind: {
		type: String,
		enum: ['personal', 'shared'],
		required: true,
	},
},
	{
		collection: 'documents_metadata',
	});

export default model('DocumentMetadata', documentSchema);

export interface DocumentFields {
	trip_id: string;
	user_id?: string;
	name: string;
	size: number;
	data_ref: string;
	aspectRatio?: number;
	type: string;
	kind: "personal" | "shared";
}
