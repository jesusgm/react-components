import React from "react";
import ConflictsResolver from "./index";

export default { title: "Molecules/Conflict Resolver", component: ConflictsResolver };

const conflicts = [
  { id: 1, local: "aaa", remote: "aab" },
  { id: 2, local: "123", remote: "adfadsf" },
  { id: 3, local: "aaad", remote: "aabd" },
  { id: 4, local: "www", remote: "eee" },
  { id: 5, local: "afdadf", remote: "adfadff" },
];

export const Default = () => (
  <ConflictsResolver conflicts={conflicts} onChange={(value) => console.log(value)} />
);
