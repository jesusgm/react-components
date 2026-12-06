import React, { useState } from "react";
import "./App.css";

import { Button, Icon, Table } from "./components";

const rows = Array.from({ length: 12 }, (_, i) => ({ id: i + 1, name: `Elemento ${i + 1}` }));

/** Small demo page. The full catalogue lives in Storybook (npm run storybook:dev). */
const App = () => {
  const [theme, setTheme] = useState("light");

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    setTheme(next);
  };

  return (
    <main className="app">
      <header className="app__header">
        <h1>React components</h1>
        <Button variant="secondary" onClick={toggleTheme}>
          Tema {theme === "light" ? "oscuro" : "claro"}
        </Button>
      </header>

      <section className="app__section">
        <h2>Bootstrap icons</h2>
        <div className="app__icons">
          {["table", "bell", "tablet", "tag", "thermometer", "trash", "tree"].map((name) => (
            <Icon key={name} font="bootstrap" name={name} size="lg" />
          ))}
        </div>
      </section>

      <section className="app__section">
        <h2>Table</h2>
        <Table headers={["Id", "Nombre"]} rows={rows} pagination={{ pageSize: 5 }} />
      </section>
    </main>
  );
};

export default App;
