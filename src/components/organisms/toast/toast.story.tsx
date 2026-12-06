import Button from "../../atoms/button";
import ToastProvider, { Toast, useToast, type ToastProviderProps } from "./index";

export default {
  title: "Organisms/Toast",
  component: ToastProvider,
  args: { placement: "bottom-right", max: 5, duration: 5000 },
  argTypes: {
    placement: {
      control: "select",
      options: ["top-right", "top-left", "bottom-right", "bottom-left", "top-center", "bottom-center"],
    },
  },
};

const row = { display: "flex", gap: "var(--space-2)", flexWrap: "wrap" as const };

const Buttons = () => {
  const { toast, dismissAll } = useToast();
  return (
    <div style={row}>
      <Button onClick={() => toast({ title: "Heads up", description: "A new version is available." })}>Info</Button>
      <Button onClick={() => toast({ title: "Saved", description: "Your changes were saved.", variant: "success" })}>
        Success
      </Button>
      <Button onClick={() => toast({ title: "Storage almost full", variant: "warning" })}>Warning</Button>
      <Button onClick={() => toast({ title: "Upload failed", description: "Try again later.", variant: "danger" })}>
        Danger
      </Button>
      <Button
        onClick={() =>
          toast({
            title: "Message archived",
            action: { label: "Undo", onClick: () => console.log("Undo") },
          })
        }
      >
        With action
      </Button>
      <Button onClick={() => toast({ title: "Sticky", description: "Stays until dismissed.", duration: Infinity })}>
        Sticky
      </Button>
      <Button variant="ghost" onClick={dismissAll}>
        Dismiss all
      </Button>
    </div>
  );
};

export const Playground = (args: ToastProviderProps) => (
  <ToastProvider {...args}>
    <Buttons />
  </ToastProvider>
);

export const Variants = () => (
  <div style={{ display: "grid", gap: "var(--space-2)", maxWidth: 360 }}>
    <Toast title="Info" description="Something happened." onDismiss={() => {}} />
    <Toast variant="success" title="Success" description="All good." onDismiss={() => {}} />
    <Toast variant="warning" title="Warning" description="Check this." onDismiss={() => {}} />
    <Toast variant="danger" title="Danger" description="Something failed." onDismiss={() => {}} />
    <Toast title="With action" action={{ label: "Undo", onClick: () => {} }} onDismiss={() => {}} />
  </div>
);

const Static = () => (
  <div style={{ display: "grid", gap: "var(--space-2)", maxWidth: "24rem" }}>
    <Toast title="Heads up" description="A new version is available." variant="info" />
    <Toast title="Saved" description="Your changes were saved." variant="success" />
    <Toast title="Storage almost full" variant="warning" />
    <Toast title="Upload failed" description="Try again later." variant="danger" action={{ label: "Retry", onClick: () => {} }} />
  </div>
);

/** The four variants rendered statically, to review them without triggering them. */
export const AllVariants = () => <Static />;
