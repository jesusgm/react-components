import TagCloud from "./index";

export default {
  title: "Molecules/Tag Cloud",
  component: TagCloud,
};

const tags = [
  { id: 1, name: "React", percentage: 100 },
  { id: 2, name: "Vite", percentage: 80 },
  { id: 3, name: "Storybook", percentage: 90 },
  { id: 4, name: "CSS", percentage: 50 },
  { id: 5, name: "Tokens", percentage: 60 },
  { id: 6, name: "Atomic Design", percentage: 95 },
  { id: 7, name: "JavaScript", percentage: 100 },
  { id: 8, name: "Vitest", percentage: 40 },
  { id: 9, name: "Accessibility", percentage: 70 },
  { id: 10, name: "Dark mode", percentage: 55 },
  { id: 11, name: "Chart.js", percentage: 35 },
  { id: 12, name: "Components", percentage: 85 },
  { id: 13, name: "Hooks", percentage: 65 },
  { id: 14, name: "BEM", percentage: 30 },
];

export const TagCloudExample = () => (
  <div>
    <h3>Tag cloud</h3>
    <p>Tags are placed on a spiral without overlapping and are rearranged with an animation every 5 seconds.</p>
    <TagCloud tags={tags} interval={5} height="360px" />
    <p>No external dependencies: the colors come from the semantic tokens of the design system.</p>
  </div>
);
