import React from "react";
import { render, cleanup } from "@testing-library/react";
import { afterEach, it } from "vitest";
import App from "./App";

afterEach(cleanup);

it("renders without crashing", () => {
  render(<App />);
});
