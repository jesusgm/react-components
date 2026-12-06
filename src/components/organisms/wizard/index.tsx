import { useEffect, useId, useRef, useState, type HTMLAttributes, type ReactNode } from "react";
import Button from "../../atoms/button";
import { useControllableState } from "../../hooks";
import { cx } from "../../utils/cx";
import "./styles.css";

export interface WizardStep {
  /** Unique id of the step */
  id: string;
  /** Title shown in the step indicator and above the content */
  title: ReactNode;
  /** Secondary text shown under the title in the step indicator */
  description?: ReactNode;
  /** Body of the step */
  content: ReactNode;
  /** Runs before leaving the step forward (Next / Finish). Return `false` to block */
  validate?: () => boolean | Promise<boolean>;
}

export interface WizardLabels {
  /** Text of the Back button */
  back?: string;
  /** Text of the Next button */
  next?: string;
  /** Text of the Finish button (last step) */
  finish?: string;
  /** Accessible label of the step indicator list */
  steps?: string;
  /** Screen-reader suffix for completed steps */
  completed?: string;
}

export interface WizardProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Steps of the flow, in order */
  steps: WizardStep[];
  /** Current step index (controlled) */
  activeStep?: number;
  /** Initial step index (uncontrolled) */
  defaultActiveStep?: number;
  /** Called with the new index when the step changes */
  onStepChange?: (index: number) => void;
  /** Called after the last step validates and Finish is pressed */
  onFinish?: () => void;
  /** When `true`, the indicator only lets you jump to steps already visited */
  linear?: boolean;
  /** Overridable texts */
  labels?: WizardLabels;
}

const DEFAULT_LABELS: Required<WizardLabels> = {
  back: "Back",
  next: "Next",
  finish: "Finish",
  steps: "Progress",
  completed: "completed",
};

/** Multi-step flow with a step indicator, per-step validation and Back / Next / Finish navigation. */
function Wizard({
  steps,
  activeStep,
  defaultActiveStep = 0,
  onStepChange,
  onFinish,
  linear = true,
  labels,
  className,
  ...rest
}: WizardProps) {
  const l = { ...DEFAULT_LABELS, ...labels };
  const [rawCurrent, setCurrent] = useControllableState(activeStep, defaultActiveStep, onStepChange);
  const last = Math.max(steps.length - 1, 0);
  const current = Math.min(Math.max(rawCurrent, 0), last);
  const [furthest, setFurthest] = useState(current);
  const [completed, setCompleted] = useState<ReadonlySet<number>>(() => new Set());
  const [pending, setPending] = useState(false);
  const requestRef = useRef(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const mounted = useRef(false);
  const baseId = useId();
  const titleId = `${baseId}-title`;

  useEffect(() => {
    setFurthest((prev) => Math.max(prev, current));
    if (mounted.current) panelRef.current?.focus();
    mounted.current = true;
  }, [current]);

  const runValidation = async (): Promise<boolean> => {
    const validate = steps[current]?.validate;
    if (!validate) return true;
    const request = ++requestRef.current;
    setPending(true);
    try {
      const ok = await validate();
      return request === requestRef.current && ok;
    } catch {
      return false;
    } finally {
      if (request === requestRef.current) setPending(false);
    }
  };

  const markCompleted = (index: number) =>
    setCompleted((prev) => (prev.has(index) ? prev : new Set(prev).add(index)));

  const goTo = async (index: number) => {
    if (index === current || index < 0 || index > last || pending) return;
    if (index > current) {
      if (linear && index > furthest) return;
      if (!(await runValidation())) return;
      markCompleted(current);
    } else {
      requestRef.current++;
    }
    setCurrent(index);
  };

  const handleNext = async () => {
    if (pending) return;
    if (!(await runValidation())) return;
    markCompleted(current);
    if (current === last) onFinish?.();
    else setCurrent(current + 1);
  };

  const handleBack = () => {
    if (current === 0) return;
    requestRef.current++;
    setPending(false);
    setCurrent(current - 1);
  };

  const step = steps[current];
  const isLast = current === last;

  return (
    <div className={cx("ds-wizard", className)} {...rest}>
      <ol className="ds-wizard__steps" aria-label={l.steps}>
        {steps.map((s, index) => {
          const isActive = index === current;
          const isDone = completed.has(index) && !isActive;
          const reachable = !linear || index <= furthest;
          return (
            <li
              key={s.id}
              className={cx(
                "ds-wizard__step",
                isActive && "ds-wizard__step--active",
                isDone && "ds-wizard__step--completed"
              )}
            >
              <button
                type="button"
                className="ds-wizard__step-button"
                aria-current={isActive ? "step" : undefined}
                disabled={!reachable || pending}
                onClick={() => void goTo(index)}
              >
                <span className="ds-wizard__marker" aria-hidden="true">
                  {isDone ? (
                    <svg viewBox="0 0 24 24" width="14" height="14" focusable="false">
                      <path
                        d="M5 12l5 5 9-10"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : (
                    index + 1
                  )}
                </span>
                <span className="ds-wizard__step-text">
                  <span className="ds-wizard__step-title">{s.title}</span>
                  {s.description !== undefined && (
                    <span className="ds-wizard__step-description">{s.description}</span>
                  )}
                  {isDone && <span className="ds-wizard__sr-only"> ({l.completed})</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {step && (
        <div
          ref={panelRef}
          className="ds-wizard__panel"
          role="group"
          aria-labelledby={titleId}
          aria-busy={pending || undefined}
          tabIndex={-1}
        >
          <h2 id={titleId} className="ds-wizard__title">
            {step.title}
          </h2>
          <div className="ds-wizard__content">{step.content}</div>
        </div>
      )}

      <div className="ds-wizard__footer">
        <Button variant="secondary" onClick={handleBack} disabled={current === 0}>
          {l.back}
        </Button>
        <Button variant="primary" onClick={() => void handleNext()} disabled={pending || steps.length === 0}>
          {isLast ? l.finish : l.next}
        </Button>
      </div>
    </div>
  );
}

export default Wizard;
