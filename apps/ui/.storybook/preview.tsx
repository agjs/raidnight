import "@fontsource-variable/manrope";
import type { Decorator, Preview } from "@storybook/react-vite";

import "../src/assets/css/tailwind.css";
import { StoryFrame } from "./StoryFrame";

// keyed by the story, so every story starts with a query client and a router of its own
const withApp: Decorator = (Story, context) => (
  <StoryFrame key={context.id}>
    <Story />
  </StoryFrame>
);

const preview: Preview = {
  parameters: {
    layout: "padded",
    // the page colour comes from the app's stylesheet (`--color-page` on `body`), not from Storybook
    backgrounds: { disable: true },
    controls: {
      matchers: {
        color: /(background|color|colour)$/i,
        date: /Date$/i
      }
    },
    // the accessibility panel reports what it finds; it does not fail a story
    a11y: { test: "todo" }
  },
  decorators: [withApp]
};

export default preview;
