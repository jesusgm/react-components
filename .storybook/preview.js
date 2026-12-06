/** @type { import('@storybook/react-vite').Preview } */
const preview = {
  parameters: {
    options: {
      storySort: {
        order: ["Atoms", "Molecules", "Organisms"],
      },
    },
  },
};

export default preview;
