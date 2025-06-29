import { Schema } from "mongoose";
import Sendable from "./Sendable";

const pollSchema = new Schema({
    votedUsers: [
        {
            type: Schema.Types.ObjectId,
            ref: "User",
        },
    ],
});

export default Sendable.discriminator("Poll", pollSchema);
