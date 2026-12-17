import fs from "node:fs";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { createShikiHighlighter } from "fumadocs-core/highlight/shiki";
import { rehypeCodeFromHighlighter } from "fumadocs-core/mdx-plugins/rehype-code.core";
import { fumadocsMdx } from "fumadocs-mdx/vite";
import { nitro } from "nitro/vite";
import { createHighlighter } from "shiki";
import { defineConfig } from "vite";

const paceGrammar = JSON.parse(
  fs.readFileSync(new URL("./pace.tmLanguage.json", import.meta.url), "utf-8"),
);

export default defineConfig({
  server: {
    port: 3000,
  },
  plugins: [
    fumadocsMdx({
      globalOptions: {
        mdxOptions: {
          rehypeCodeOptions: false,
          rehypePlugins: (plugins) => [
            [
              rehypeCodeFromHighlighter,
              ({ transformers }: { transformers: any[] }) =>
                createShikiHighlighter(
                  () =>
                    createHighlighter({
                      themes: ["github-light", "github-dark"],
                      langs: [paceGrammar as any],
                    }),
                  {
                    themes: {
                      light: "github-light",
                      dark: "github-dark",
                    },
                    defaultColor: false,
                    transformers,
                  },
                ),
              { tokens: "html" },
            ],
            ...plugins,
          ],
        },
      },
    }),
    tailwindcss(),
    tanstackStart({
      spa: {
        enabled: true,
        prerender: {
          enabled: true,
          crawlLinks: true,
        },
      },

      pages: [
        {
          path: "/docs",
        },
        {
          path: "/blog",
        },
        {
          path: "/api/search",
        },
        {
          path: "llms-full.txt",
        },
        {
          path: "llms.txt",
        },
      ],
    }),
    react(),
    // please see https://tanstack.com/start/latest/docs/framework/react/guide/hosting#nitro for guides on hosting
    nitro({ preset: "node-server" }),
  ],
  build: {
    rolldownOptions: {
      onwarn(warning, warn) {
        if (warning.code === "MODULE_LEVEL_DIRECTIVE") return;
        warn(warning);
      },
    },
  },
  resolve: {
    tsconfigPaths: true,
    alias: {
      tslib: "tslib/tslib.es6.js",
    },
  },
});
