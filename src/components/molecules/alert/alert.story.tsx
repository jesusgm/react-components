import { useState } from "react";
import Button from "../../atoms/button";
import Alert from "./index";

export default {
  title: "Molecules/Alert",
  component: Alert,
  args: { variant: "info", title: "Heads up", children: "Prices may change until the booking is confirmed." },
  argTypes: {
    variant: { control: "inline-radio", options: ["info", "success", "warning", "danger"] },
  },
};

export const Playground = {};

export const Variants = () => (
  <div style={{ display: "grid", gap: "var(--space-3)" }}>
    <Alert variant="info" title="Info">Your session will expire in 10 minutes.</Alert>
    <Alert variant="success" title="Success">Booking confirmed.</Alert>
    <Alert variant="warning" title="Warning">Only 2 rooms left at this price.</Alert>
    <Alert variant="danger" title="Error">The payment could not be processed.</Alert>
  </div>
);

export const WithoutTitle = { args: { title: undefined } };

export const WithoutIcon = { args: { icon: null } };

export const Dismissible = () => {
  const [open, setOpen] = useState(true);
  return open ? (
    <Alert variant="success" title="Saved" onClose={() => setOpen(false)}>
      Your changes have been saved.
    </Alert>
  ) : (
    <Button onClick={() => setOpen(true)}>Show again</Button>
  );
};

export const WithAction = {
  args: {
    variant: "danger",
    title: "Payment failed",
    children: "Please check your card details and try again.",
    action: <Button size="sm" variant="danger">Retry</Button>,
    onClose: () => {},
  },
};
