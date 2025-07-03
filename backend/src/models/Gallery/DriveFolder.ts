import { Schema, model } from "mongoose";
import Trip from "../Trip";

const driveFolderSchema = new Schema({
    folderID: {
        type: String,
        required: true,
    }, // Google Drive folder UUID
    tripID: {
        type: Schema.Types.ObjectId,
        ref: Trip,
        required: true,
    },
});

export default model("DriveFolder", driveFolderSchema);
