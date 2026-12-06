import React, { useState } from "react";
import PropTypes from "prop-types";
import ConflictItem from "./components/conflictItem";

const propTypes = {
  /** List of conflicts: { id, local, remote } */
  conflicts: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
      local: PropTypes.string,
      remote: PropTypes.string,
    })
  ).isRequired,
  /** Called with the resolved values ({ [id]: value }) on every change */
  onChange: PropTypes.func,
};

function ConflictsResolver({ conflicts, onChange }) {
  const [result, setResult] = useState({});

  const resolve = (id, value) => {
    setResult((prev) => {
      const next = { ...prev, [id]: value };
      if (onChange) onChange(next);
      return next;
    });
  };

  return (
    <div className="ds-conflict-resolver">
      <div className="ds-conflict-resolver__header">
        <span>Local</span>
        <span>Resultado</span>
        <span>Remoto</span>
      </div>
      {conflicts.map((conflict) => (
        <ConflictItem key={conflict.id} data={conflict} result={result[conflict.id]} resolve={resolve} />
      ))}
    </div>
  );
}

ConflictsResolver.propTypes = propTypes;

export default ConflictsResolver;
