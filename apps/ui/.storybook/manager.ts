import { addons } from "storybook/manager-api";
import { create } from "storybook/theming";

// Storybook's own frame in the dark, so the charcoal pages of the app do not sit in a white window.
addons.setConfig({
  theme: create({ base: "dark", brandTitle: "Raid Night" })
});
