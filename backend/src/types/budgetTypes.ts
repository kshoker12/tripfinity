import { Types } from "mongoose";

export interface GroupPurchase {
    _id: Types.ObjectId;
    trip_id: Types.ObjectId;
    date: string;
    purchase_id: Types.ObjectId;
    cost: number;
    split_type: string;
    description: string;
}

export interface Transaction {
    _id: Types.ObjectId;
    trip_id: Types.ObjectId;
    sender_id: Types.ObjectId;
    receiver_id: Types.ObjectId;
    amount: number;
    date: string;
    method: string;
}
