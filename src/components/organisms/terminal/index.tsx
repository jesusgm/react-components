import { useState, useEffect, useId, type ReactNode } from "react";
import "./styles.css";

export interface TerminalProps {
  /** Output shown above the prompt */
  children?: ReactNode;
  /** Called with the command typed when Enter is pressed */
  onCommand?: (command: string) => void;
  /** User shown in the prompt */
  username?: string;
  /** Host shown in the prompt. Default: `window.location.hostname` */
  host?: string;
  /** Current directory shown in the prompt */
  path?: string;
}

const Terminal = ({
  children,
  onCommand,
  username = "user",
  host = typeof window !== "undefined" ? window.location.hostname : "localhost",
  path = "~",
}: TerminalProps) => {
  const id = `terminal-${useId()}`;
  const [history, setHistory] = useState<string[]>([]);
  const [historyPos, setHistoryPos] = useState(0);
  const [command, setCommand] = useState("");

  useEffect(() => {
    const terminal = document.getElementById(id);
    if (!terminal) return undefined;
    terminal.addEventListener("keydown", handleKey);

    return () => {
      terminal.removeEventListener("keydown", handleKey);
    };
  });

  const handleKey = (e: KeyboardEvent) => {
    e.stopPropagation();
    if (e.keyCode === 13) {
      setHistory([command, ...history]);
      setCommand("");
      if (onCommand) {
        onCommand(command);
      }
    }
    if (e.keyCode === 8) {
      setCommand(command.slice(0, -1));
    }
    if (e.keyCode === 38) {
      //arrow up
      if (history.length > historyPos + 1) {
        setCommand(history[historyPos + 1]);
        setHistoryPos(historyPos + 1);
      }
    }
    if (e.keyCode === 40) {
      //arrow down
      if (historyPos > 0) {
        setCommand(history[historyPos - 1]);
        setHistoryPos(historyPos - 1);
      }
    }
    if (
      (e.keyCode >= 48 && e.keyCode <= 57) ||
      (e.keyCode >= 65 && e.keyCode <= 90) ||
      (e.keyCode >= 96 && e.keyCode <= 105) ||
      e.keyCode === 32
    ) {
      setCommand(`${command}${e.key}`);
    }
  };

  return (
    <div className="ds-terminal">
      <div className="ds-terminal__toolbar">
        <div className="ds-terminal__buttons">
          <button className="ds-terminal__button ds-terminal__button--exit" aria-label="Cerrar">
            &#10005;
          </button>
          <button className="ds-terminal__button" aria-label="Minimizar">&#9472;</button>
          <button className="ds-terminal__button" aria-label="Maximizar">&#9723;</button>
        </div>
        <p className="ds-terminal__title">
          {username}@{host}:~
        </p>
      </div>
      <div className="ds-terminal__body" id={id} tabIndex={0}>
        <pre className="ds-terminal__history">{children}</pre>
        <div className="ds-terminal__prompt">
          <span className="ds-terminal__user">
            {username}@{host}:
          </span>
          <span className="ds-terminal__location">{path}</span>
          <span className="ds-terminal__dollar">$</span>
          <span className="ds-terminal__command">{command}</span>
          <span className="ds-terminal__cursor"></span>
        </div>
      </div>
    </div>
  );
};

export default Terminal;
