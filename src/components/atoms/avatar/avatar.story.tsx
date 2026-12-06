import Avatar from "./index";

const photo =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#6366f1"/><circle cx="32" cy="26" r="12" fill="#e0e7ff"/><rect x="12" y="42" width="40" height="22" rx="11" fill="#e0e7ff"/></svg>',
  );

export default {
  title: "Atoms/Avatar",
  component: Avatar,
  args: { name: "Ada Lovelace", size: "md", shape: "circle" },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg", "xl"] },
    shape: { control: "inline-radio", options: ["circle", "square"] },
  },
};

export const Playground = {};

const row = { display: "flex", gap: "var(--space-3)", alignItems: "center" };

export const WithImage = () => (
  <div style={row}>
    <Avatar src={photo} alt="Ada Lovelace" />
    <Avatar src={photo} alt="Ada Lovelace" shape="square" />
  </div>
);

export const Initials = () => (
  <div style={row}>
    <Avatar name="Ada Lovelace" />
    <Avatar name="Grace Hopper" shape="square" />
    <Avatar name="Linus" />
  </div>
);

export const BrokenImage = () => <Avatar src="https://invalid.example/missing.png" name="Alan Turing" />;

export const Sizes = () => (
  <div style={row}>
    <Avatar name="Ada Lovelace" size="sm" />
    <Avatar name="Ada Lovelace" size="md" />
    <Avatar name="Ada Lovelace" size="lg" />
    <Avatar name="Ada Lovelace" size="xl" />
  </div>
);
