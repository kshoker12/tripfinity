import { Schema, model } from 'mongoose';

const documentDataSchema = new Schema({
	data: {
		type: String,
		required: true,
	},
},
	{
		collection: 'documents_data'
	});

export default model('DocumentData', documentDataSchema);

export interface DocumentDataFields {
	data: string;
}