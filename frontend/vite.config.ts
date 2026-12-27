import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Source maps let the browser tests report coverage for the original files. The real app is built without them.
export default defineConfig({ plugins: [react()], build: { sourcemap: Boolean(process.env.COVERAGE) } });
