// webpack.config.js (ESM)
// tell webpack how to bundle and serve project
//tells webpack where app starts, where to put bundled file, how to run dev server

//bundle = projects proccesed code - for browser to load them efficiently
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default {
  mode: "development",

  entry: "./dist/main.js",

  output: {
    filename: "bundle.js",
    path: path.resolve(__dirname, "build"),
    clean: true,
  },

  devServer: {
    static: path.join(__dirname, "."),
    port: 3000,
    open: true,
    hot: true,
  },
};