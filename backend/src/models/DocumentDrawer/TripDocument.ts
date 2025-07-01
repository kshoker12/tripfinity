import { Schema, model } from "mongoose";

const tripDocumentSchema = new Schema({
    filename: {
        type: String,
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
    }, // Assume file is stored in a cloud or local path
    fileType: {
        type: String,
        enum: ["pdf", "jpg", "png"],
        required: true,
    }, // for extra control
    fileSize: {
        type: Number,
        max: 5 * 1024 * 1024,
    }, // max 5MB
});

export default model("TripDocument", tripDocumentSchema);
