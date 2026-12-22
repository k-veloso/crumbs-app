// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import starlight from "@astrojs/starlight";

export default defineConfig({
  site: "https://addcrumbs.com",
  output: "static",
  trailingSlash: "always",
  integrations: [
    sitemap({
      filter: (page) =>
        ![
          "/preview/",
          "/features-preview/",
          "/getting-started/",
          "/markdown-reader/",
          "/shortcuts/",
          "/troubleshooting/",
        ].includes(new URL(page).pathname),
    }),
    starlight({
      title: "Crumbs Help",
      description:
        "Guides for page and ChatGPT outlines, Markdown and JSON readers, and Crumbs settings.",
      favicon: "/favicon.svg",
      logo: {
        light: "./src/assets/images/crumbs-lockup-horizontal.svg",
        dark: "./src/assets/images/crumbs-lockup-horizontal-dark.svg",
        alt: "Crumbs",
        replacesTitle: true,
      },
      social: [
        {
          icon: "github",
          label: "Crumbs on GitHub",
          href: "https://github.com/k-veloso/crumbs-app",
        },
      ],
      sidebar: [
        {
          label: "Help center",
          items: [
            { label: "Overview", slug: "help" },
            { label: "Getting Started", slug: "help/getting-started" },
            {
              label: "Where Crumbs appears",
              slug: "help/choose-where-crumbs-appears",
            },
            { label: "ChatGPT Navigator", slug: "help/chatgpt" },
            { label: "Markdown Reader", slug: "help/markdown-reader" },
            { label: "JSON Reader", slug: "help/json-reader" },
            { label: "Keyboard Shortcuts", slug: "help/shortcuts" },
            { label: "Troubleshooting", slug: "help/troubleshooting" },
          ],
        },
        {
          label: "More",
          items: [
            { label: "Changelog", link: "/changelog/" },
            { label: "Privacy Policy", link: "/privacy/" },
            { label: "Contact", link: "/contact/" },
            { label: "Product home", link: "/" },
          ],
        },
      ],
      disable404Route: true,
      customCss: ["./src/styles/starlight.css"],
      components: {
        Head: "./src/components/StarlightHead.astro",
        Header: "./src/components/StarlightHeader.astro",
        TableOfContents: "./src/components/StarlightTableOfContents.astro",
      },
      editLink: {
        baseUrl: "https://github.com/k-veloso/crumbs-app/edit/main/",
      },
    }),
  ],
});
