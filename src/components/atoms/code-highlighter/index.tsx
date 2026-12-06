import { useEffect, useRef } from "react";
import hljs from "highlight.js";
import "./railscasts.css";
import "./styles.css";

export interface CodeHighlighterProps {
  /** highlight.js language name (e.g. `javascript`, `bash`, `sql`). Unknown or empty: plain text */
  lang?: string;
  /** Source code to highlight */
  children?: string;
}

function CodeHighlighter({ children = "", lang }: CodeHighlighterProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.textContent = children;
    delete el.dataset.highlighted;
    el.className = lang && hljs.getLanguage(lang) ? `hljs language-${lang}` : "hljs";
    hljs.highlightElement(el);
  }, [children, lang]);

  return (
    <pre className="ds-code">
      <code ref={ref} />
    </pre>
  );
}

export default CodeHighlighter;
