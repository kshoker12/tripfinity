import { Schema, model } from "mongoose";

const personalDocumentSchema = new Schema({
    filename: {
        type: String,
        required: true,
    },
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    trip: {
        type: Schema.Types.ObjectId,
        ref: "Trip",
        required: true,
    },
    fileUrl: {
        type: String,
        required: true,
    },
    fileType: {
        type: String,
        enum: ["pdf", "jpg", "png"],
        required: true,
    },
    fileSize: {
        type: Number,
        max: 5 * 1024 * 1024,
    },
});

export default model("PersonalDocument", personalDocumentSchema);
