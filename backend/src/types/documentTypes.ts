import { Types } from "mongoose";

export type EntryType = "personal" | "shared";

export interface Code {
    _id: Types.ObjectId;
    trip_id: Types.ObjectId;
    user_id?: Types.ObjectId;
    name: string;
    value: string;
    type: EntryType;
}

export interface DocumentFile {
    _id: Types.ObjectId;
    trip_id: Types.ObjectId;
    user_id?: Types.ObjectId;
    name: string;
    url: string;
    type: string;
    kind: EntryType;
}
