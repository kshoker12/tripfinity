import dotenv from "dotenv";
dotenv.config();

import App from "./app";

// Only run when this file is executed directly
if (require.main === module) {
    const app = new App();
    app.start();
}
