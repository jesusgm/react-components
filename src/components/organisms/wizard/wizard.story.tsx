import Checkbox from "../../atoms/checkbox";
import { useState } from "react";
import Wizard, { type WizardStep } from "./index";

const steps: WizardStep[] = [
  { id: "account", title: "Account", description: "Your credentials", content: <p>Create your account.</p> },
  { id: "profile", title: "Profile", description: "About you", content: <p>Tell us about yourself.</p> },
  { id: "plan", title: "Plan", description: "Pick a plan", content: <p>Choose the plan that fits you.</p> },
  { id: "review", title: "Review", content: <p>Check everything before finishing.</p> },
];

export default {
  title: "Organisms/Wizard",
  component: Wizard,
  args: { steps, linear: true },
};

export const Playground = {};

export const NonLinear = () => <Wizard steps={steps} linear={false} />;

export const WithValidation = () => {
  const [accepted, setAccepted] = useState(false);
  const [done, setDone] = useState(false);
  const validated: WizardStep[] = [
    {
      id: "terms",
      title: "Terms",
      content: (
        <Checkbox
          label="I accept the terms (required to continue)"
          checked={accepted}
          onChange={(e) => setAccepted(e.target.checked)}
        />
      ),
      validate: () => accepted,
    },
    {
      id: "async",
      title: "Async check",
      description: "Waits one second",
      content: <p>Next simulates a server-side check.</p>,
      validate: () => new Promise<boolean>((resolve) => setTimeout(() => resolve(true), 1000)),
    },
    { id: "done", title: "Done", content: <p>{done ? "Finished!" : "Press Finish."}</p> },
  ];
  return <Wizard steps={validated} onFinish={() => setDone(true)} />;
};

export const Controlled = () => {
  const [step, setStep] = useState(1);
  return (
    <>
      <Wizard steps={steps} activeStep={step} onStepChange={setStep} />
      <p>Active step index: {step}</p>
    </>
  );
};

export const CustomLabels = () => (
  <Wizard steps={steps} labels={{ back: "Previous", next: "Continue", finish: "Submit", steps: "Signup steps" }} />
);
