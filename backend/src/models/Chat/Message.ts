import { Schema } from "mongoose";
import Sendable from "./Sendable";

const messageSchema = new Schema({
    // additional fields if needed, but already covered by Sendable
});

export default Sendable.discriminator("Message", messageSchema);
