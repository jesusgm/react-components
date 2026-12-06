import React, { useEffect, useRef } from "react";
import PropTypes from "prop-types";
import hljs from "highlight.js";
import "./railscasts.css";
import "./styles.css";

const propTypes = {
  lang: PropTypes.string,
  children: PropTypes.string,
};

function CodeHightlighter({ children = "", lang }) {
  const ref = useRef(null);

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

CodeHightlighter.propTypes = propTypes;

export default CodeHightlighter;
