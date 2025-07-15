import { Schema, model } from 'mongoose';
import Trip from '../Trip';

const groupPurchaseSchema = new Schema({
	trip_id: {
		type: Schema.Types.ObjectId,
		ref: Trip,
		required: true,
	},
	date: {
		type: String,
		required: true,
	},
	purchase_id: {
		type: Schema.Types.ObjectId,
		required: true,
	}, // ID of related transaction/item
	cost: {
		type: Number,
		required: true,
	},
	split_type: {
		type: String,
		required: true,
	}, // e.g., "even", "custom"
	description: {
		type: String,
		required: true,
	},
	splits: [
    {
      member_id: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
      },
      amount: {
        type: Number,
        required: true,
      },
    },
  ]
});

export default model('GroupPurchase', groupPurchaseSchema);
