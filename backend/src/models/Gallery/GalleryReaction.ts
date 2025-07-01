import { Schema, model } from "mongoose";

const galleryReactionSchema = new Schema({
    imageID: {
        type: Schema.Types.ObjectId,
        ref: "GalleryImageMeta",
        required: true,
    },
    userID: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    reaction: {
        type: String,
        required: true,
    }, // e.g., '❤️', '🔥', '😂'
});

export default model("GalleryReaction", galleryReactionSchema);
