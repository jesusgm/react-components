import React, { useState } from "react";
import List from "./index";

export default {
  title: "Molecules/List"
};

const Item = ({ className, onClick, name }) => (
  <li className={className} onClick={onClick}>
    {name}
  </li>
);

export const Lista = () => {
  const [selected, setSelected] = useState(2);
  return (
  <div>
    <h3>List</h3>
    <List
      identifier="id"
      selected={selected}
      onItemClick={(item) => setSelected(item.id)}
      ListItem={Item}
    >
      {[
        {
          id: 1,
          name: "element1"
        },
        {
          id: 2,
          name: "element2"
        },
        {
          id: 3,
          name: "element3"
        },
        {
          id: 4,
          name: "element4"
        }
      ]}
    </List>
  </div>
  );
};
