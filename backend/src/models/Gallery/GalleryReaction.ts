import { Schema, model } from "mongoose";
import User from "../User";
import GalleryImage from "./GalleryImage";

const galleryReactionSchema = new Schema({
    imageID: {
        type: Schema.Types.ObjectId,
        ref: GalleryImage,  // TODO: confirm if this refers to the correct model
        required: true,
    },
    userID: {
        type: Schema.Types.ObjectId,
        ref: User,
        required: true,
    },
    reaction: {
        type: String,
        required: true,
    }, // e.g., '❤️', '🔥', '😂'
});

export default model("GalleryReaction", galleryReactionSchema);
