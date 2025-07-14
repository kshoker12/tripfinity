import {reactRouter} from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import {defineConfig} from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
    plugins: [tailwindcss(), reactRouter(), tsconfigPaths()],
    /* https://github.com/gridstack/gridstack.js/issues/3020#issuecomment-2979996661 */
    ssr: {
        noExternal: ['gridstack']
    }
});
