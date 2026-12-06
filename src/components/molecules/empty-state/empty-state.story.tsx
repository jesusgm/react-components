import Button from "../../atoms/button";
import EmptyState from "./index";

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-4-4" />
  </svg>
);

export default {
  title: "Molecules/Empty State",
  component: EmptyState,
  args: {
    icon: <SearchIcon />,
    title: "No hotels found",
    description: "Try changing the dates or removing some filters.",
    action: <Button variant="primary">Clear filters</Button>,
    size: "md",
  },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md"] },
  },
};

export const Playground = {};

export const Small = { args: { size: "sm", action: <Button size="sm">Clear filters</Button> } };

export const TitleOnly = { args: { icon: undefined, description: undefined, action: undefined } };
