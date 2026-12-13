import type { Preview } from "@storybook/react-vite";
import "../src/index.css";

const preview: Preview = {
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    controls: { expanded: true },
    a11y: {
      test: "error",
    },
  },
};

export default preview;
