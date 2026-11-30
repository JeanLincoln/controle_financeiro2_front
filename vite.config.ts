import path from "path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        onlyExplicitManualChunks: true,
        manualChunks(id) {
          const icon = id.match(/\/lucide-react\/dist\/esm\/icons\/([a-z])/);
          if (icon) {
            // Keep the full catalog available for icons already saved in records.
            const group = Math.floor((icon[1].charCodeAt(0) - 97) / 7);
            return `lucide-icons-${group + 1}`;
          }
          if (id.includes("/node_modules/recharts/")) return "recharts";
          if (id.includes("/node_modules/swiper/")) return "swiper";
          if (id.includes("/node_modules/@radix-ui/")) return "radix-ui";
          if (
            /\/node_modules\/(react|react-dom|react-router|scheduler)\//.test(
              id
            )
          ) {
            return "react-runtime";
          }
          if (
            /\/node_modules\/(zod|react-hook-form|@hookform\/resolvers)\//.test(
              id
            )
          ) {
            return "forms";
          }
          if (/\/node_modules\/(date-fns|react-day-picker)\//.test(id)) {
            return "dates";
          }
        }
      }
    }
  },
  resolve: {
    alias: [
      {
        find: "@",
        replacement: path.resolve(__dirname, "/src")
      },
      {
        find: "@entities",
        replacement: path.resolve(__dirname, "./src/entities")
      },
      {
        find: "@components",
        replacement: path.resolve(__dirname, "./src/components")
      },
      {
        find: "@assets",
        replacement: path.resolve(__dirname, "./src/assets")
      },
      {
        find: "@routes",
        replacement: path.resolve(__dirname, "./src/routes")
      },
      {
        find: "@screens",
        replacement: path.resolve(__dirname, "./src/screens")
      },
      {
        find: "@store",
        replacement: path.resolve(__dirname, "./src/store")
      },
      {
        find: "@theme",
        replacement: path.resolve(__dirname, "./src/theme")
      },
      {
        find: "@utils",
        replacement: path.resolve(__dirname, "./src/utils")
      },
      {
        find: "@hooks",
        replacement: path.resolve(__dirname, "./src/hooks")
      },
      {
        find: "@constants",
        replacement: path.resolve(__dirname, "./src/constants")
      },
      {
        find: "@theme",
        replacement: path.resolve(__dirname, "./src/theme")
      }
    ]
  }
});
