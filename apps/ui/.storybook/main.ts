import type { StorybookConfig } from "@storybook/react-vite";

/*
 * Storybook for the web app's primitives. It builds with the app's own Vite config (the Tailwind plugin, the `@`
 * alias), so a story looks as the control does in the app. Stories sit beside the component: `<Name>.stories.tsx`.
 */
const config: StorybookConfig = {
  stories: ["../src/**/*.stories.tsx"],
  addons: ["@storybook/addon-a11y"],
  framework: {
    name: "@storybook/react-vite",
    options: {}
  },
  // the class icons, covers and crests the components read from the site's root
  staticDirs: ["../public"],
  typescript: {
    // `bun run typecheck` checks the stories; the build does not check them a second time
    check: false,
    reactDocgen: "react-docgen"
  },
  core: {
    disableTelemetry: true
  }
};

export default config;
