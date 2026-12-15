import { defineConfig } from "vite";
import tw from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";

// The suite runtime already supplies React, Supabase and its survey component.
export default defineConfig({
  base: "/ui3/",
  plugins: [tw(), react()],
  build: {
    outDir: "../ui3",
    emptyOutDir: false,
    lib: {
      entry: "src/App.tsx",
      formats: ["es"],
      fileName: () => "quick.js",
      cssFileName: "quick",
    },
    rollupOptions: {
      external: ["react", "react/jsx-runtime", "suite-runtime"],
      output: { paths: () => "/ui3/assets/index-CGcTZU8Z.js?v=bridge41-required1" },
    },
  },
});
