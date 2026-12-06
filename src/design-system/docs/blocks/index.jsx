import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import "./blocks.css";

/** Reads the computed value of a CSS custom property on an element (live, theme aware). */
function useTokenValue(name, ref) {
  const [value, setValue] = useState("");

  useLayoutEffect(() => {
    const read = () => {
      const el = (ref && ref.current) || document.documentElement;
      setValue(getComputedStyle(el).getPropertyValue(name).trim());
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "style"] });
    return () => observer.disconnect();
  }, [name, ref]);

  return value;
}

function CopyToken({ name }) {
  const [copied, setCopied] = useState(false);
  const text = `var(${name})`;

  const copy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1200);
      });
    }
  };

  return (
    <button type="button" className="dsdoc-copy" onClick={copy} title={`Copiar ${text}`}>
      <code>{name}</code>
      <span className="dsdoc-copy__hint">{copied ? "¡Copiado!" : "Copiar"}</span>
    </button>
  );
}

function TokenValue({ name, scopeRef }) {
  const value = useTokenValue(name, scopeRef);
  return <code className="dsdoc-value">{value}</code>;
}

/* ------------------------------------------------------------------ */
/* Colors                                                              */
/* ------------------------------------------------------------------ */

function Swatch({ name }) {
  const value = useTokenValue(name);
  const step = name.split("-").pop();
  return (
    <div className="dsdoc-swatch">
      <div className="dsdoc-swatch__color" style={{ background: `var(${name})` }} />
      <div className="dsdoc-swatch__meta">
        <strong>{step}</strong>
        <code>{value}</code>
      </div>
    </div>
  );
}

/** Primitive palettes, one row per hue. */
export function ColorPalette({ palettes }) {
  return (
    <div className="dsdoc-palettes">
      {palettes.map((palette) => (
        <section key={palette.name} className="dsdoc-palette">
          <header className="dsdoc-palette__header">
            <h4>{palette.name}</h4>
            <span>{palette.role}</span>
          </header>
          <div className="dsdoc-palette__row">
            {palette.tokens.map((token) => (
              <Swatch key={token} name={token} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function ThemedSwatch({ name, theme }) {
  const ref = useRef(null);
  const value = useTokenValue(name, ref);
  return (
    <div className="dsdoc-themed" data-theme={theme} ref={ref}>
      <div className="dsdoc-themed__chip" style={{ background: `var(${name})` }} />
      <code>{value}</code>
    </div>
  );
}

/** Semantic tokens with their value in the light and the dark theme. */
export function SemanticColors({ groups }) {
  return (
    <div className="dsdoc-semantic">
      {groups.map((group) => (
        <section key={group.group}>
          <h4>{group.group}</h4>
          <table className="dsdoc-table">
            <thead>
              <tr>
                <th>Token</th>
                <th>Uso</th>
                <th>Claro</th>
                <th>Oscuro</th>
              </tr>
            </thead>
            <tbody>
              {group.tokens.map(([name, usage]) => (
                <tr key={name}>
                  <td>
                    <CopyToken name={name} />
                  </td>
                  <td className="dsdoc-muted">{usage}</td>
                  <td>
                    <ThemedSwatch name={name} theme="light" />
                  </td>
                  <td>
                    <ThemedSwatch name={name} theme="dark" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Generic token table with a visual preview column                   */
/* ------------------------------------------------------------------ */

/**
 * @param tokens  Array of [name, description]
 * @param preview (name) => ReactNode   visual sample for each token
 */
export function TokenTable({ tokens, preview, previewLabel = "Ejemplo" }) {
  return (
    <table className="dsdoc-table">
      <thead>
        <tr>
          <th>Token</th>
          <th>Valor</th>
          <th>Uso</th>
          {preview ? <th>{previewLabel}</th> : null}
        </tr>
      </thead>
      <tbody>
        {tokens.map(([name, usage]) => (
          <tr key={name}>
            <td>
              <CopyToken name={name} />
            </td>
            <td>
              <TokenValue name={name} />
            </td>
            <td className="dsdoc-muted">{usage}</td>
            {preview ? <td className="dsdoc-preview-cell">{preview(name)}</td> : null}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ------------------------------------------------------------------ */
/* Ready-made previews                                                 */
/* ------------------------------------------------------------------ */

export function SpacingScale({ tokens }) {
  return (
    <TokenTable
      tokens={tokens}
      preview={(name) => <div className="dsdoc-space-bar" style={{ width: `var(${name})` }} />}
    />
  );
}

export function FontFamilies({ tokens }) {
  return (
    <TokenTable
      tokens={tokens}
      preview={(name) => (
        <span style={{ fontFamily: `var(${name})`, fontSize: "var(--font-size-lg)" }}>
          El veloz murciélago hindú 0123456789
        </span>
      )}
    />
  );
}

export function TypeScale({ tokens }) {
  return (
    <TokenTable
      tokens={tokens}
      preview={(name) => (
        <span style={{ fontSize: `var(${name})`, lineHeight: "var(--line-height-tight)" }}>Aa Sistema de diseño</span>
      )}
    />
  );
}

export function FontWeights({ tokens }) {
  return (
    <TokenTable
      tokens={tokens}
      preview={(name) => (
        <span style={{ fontWeight: `var(${name})`, fontSize: "var(--font-size-lg)" }}>Sistema de diseño</span>
      )}
    />
  );
}

export function LineHeights({ tokens }) {
  return (
    <TokenTable
      tokens={tokens}
      preview={(name) => (
        <p className="dsdoc-lh" style={{ lineHeight: `var(${name})` }}>
          Los tokens son las decisiones visuales del sistema: colores, espacios y tipografía, guardadas como variables
          para que todos los componentes las compartan.
        </p>
      )}
    />
  );
}

export function RadiusSamples({ tokens }) {
  return (
    <TokenTable
      tokens={tokens}
      preview={(name) => <div className="dsdoc-radius" style={{ borderRadius: `var(${name})` }} />}
    />
  );
}

export function BorderSamples({ tokens }) {
  return (
    <TokenTable
      tokens={tokens}
      preview={(name) => <div className="dsdoc-border" style={{ borderWidth: `var(${name})` }} />}
    />
  );
}

export function ShadowSamples({ tokens }) {
  return (
    <TokenTable
      tokens={tokens}
      preview={(name) => <div className="dsdoc-shadow" style={{ boxShadow: `var(${name})` }} />}
    />
  );
}

export function SizeSamples({ tokens }) {
  return (
    <TokenTable
      tokens={tokens}
      preview={(name) => <div className="dsdoc-size" style={{ height: `var(${name})`, width: `var(${name})` }} />}
    />
  );
}

function MotionBox({ duration, easing }) {
  const [on, setOn] = useState(false);
  return (
    <div className="dsdoc-motion" onMouseEnter={() => setOn(true)} onMouseLeave={() => setOn(false)}>
      <div
        className="dsdoc-motion__ball"
        style={{
          transform: on ? "translateX(160px)" : "translateX(0)",
          transitionProperty: "transform",
          transitionDuration: `var(${duration})`,
          transitionTimingFunction: `var(${easing})`,
        }}
      />
    </div>
  );
}

export function DurationSamples({ tokens }) {
  return (
    <TokenTable
      tokens={tokens}
      previewLabel="Pasa el ratón"
      preview={(name) => <MotionBox duration={name} easing="--easing-standard" />}
    />
  );
}

export function EasingSamples({ tokens }) {
  return (
    <TokenTable
      tokens={tokens}
      previewLabel="Pasa el ratón"
      preview={(name) => <MotionBox duration="--duration-slower" easing={name} />}
    />
  );
}

export function ZIndexTable({ tokens }) {
  return <TokenTable tokens={tokens} />;
}

export function BreakpointTable({ breakpoints }) {
  const [width, setWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 0);
  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return (
    <table className="dsdoc-table">
      <thead>
        <tr>
          <th>Nombre</th>
          <th>Ancho mínimo</th>
          <th>Media query</th>
          <th>Activo ahora</th>
        </tr>
      </thead>
      <tbody>
        {Object.entries(breakpoints).map(([name, px]) => (
          <tr key={name}>
            <td>
              <code>{name}</code>
            </td>
            <td>
              <code>{px}px</code>
            </td>
            <td>
              <code>@media (min-width: {px}px)</code>
            </td>
            <td>{width >= px ? "✓" : "—"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Small example card built only with semantic tokens (used on the overview page). */
export function TokenShowcase() {
  return (
    <div className="dsdoc-showcase">
      {["light", "dark"].map((theme) => (
        <div key={theme} className="dsdoc-showcase__panel" data-theme={theme}>
          <span className="dsdoc-showcase__eyebrow">tema {theme === "light" ? "claro" : "oscuro"}</span>
          <h4 className="dsdoc-showcase__title">Tarjeta hecha con tokens</h4>
          <p className="dsdoc-showcase__text">
            Superficie, texto, borde, radio, espacios y sombra salen de variables semánticas.
          </p>
          <div className="dsdoc-showcase__actions">
            <span className="dsdoc-showcase__btn dsdoc-showcase__btn--primary">Primario</span>
            <span className="dsdoc-showcase__btn">Secundario</span>
          </div>
          <div className="dsdoc-showcase__badges">
            <span className="dsdoc-badge dsdoc-badge--success">Éxito</span>
            <span className="dsdoc-badge dsdoc-badge--warning">Aviso</span>
            <span className="dsdoc-badge dsdoc-badge--danger">Peligro</span>
            <span className="dsdoc-badge dsdoc-badge--info">Info</span>
          </div>
        </div>
      ))}
    </div>
  );
}
