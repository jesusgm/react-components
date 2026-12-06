import Header from "./index";
import Button from "../../atoms/button";
import ThemeProvider from "../../utils/theme-provider";

const links = [
  { label: "Dashboard", href: "#dashboard", active: true },
  { label: "Projects", href: "#projects" },
  { label: "Team", href: "#team" },
  { label: "Reports", href: "#reports" },
];

export default {
  title: "Organisms/Header",
  component: Header,
  args: {
    brand: "Acme",
    links,
    sticky: false,
    showThemeToggle: false,
  },
};

export const Playground = {};

export const WithActions = () => (
  <Header
    brand={<strong>Acme</strong>}
    links={links}
    actions={
      <>
        <Button variant="ghost">Sign in</Button>
        <Button variant="primary">Sign up</Button>
      </>
    }
  />
);

export const WithThemeToggle = () => <Header brand="Acme" links={links} showThemeToggle />;

export const WithThemeProvider = () => (
  <ThemeProvider defaultTheme="light">
    <Header brand="Acme" links={links} showThemeToggle />
  </ThemeProvider>
);

export const Sticky = () => (
  <div style={{ height: 320, overflow: "auto", border: "1px solid var(--color-border)" }}>
    <Header brand="Acme" links={links} sticky />
    <div style={{ padding: "var(--space-4)", height: 1000 }}>Scroll down: the header stays on top.</div>
  </div>
);

export const ButtonLinks = () => (
  <Header
    brand="Acme"
    links={[
      { label: "Home", onClick: () => {}, active: true },
      { label: "Settings", onClick: () => {} },
    ]}
  />
);

export const BrandOnly = () => <Header brand="Acme" actions={<Button variant="primary">Get started</Button>} />;
