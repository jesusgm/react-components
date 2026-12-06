import { useState } from "react";
import List, { type ListItemProps } from "./index";

interface Element {
  id: number;
  name: string;
}

export default {
  title: "Molecules/List"
};

const Item = ({ className, onClick, name }: ListItemProps<Element>) => (
  <li className={className} onClick={onClick}>
    {name}
  </li>
);

export const Lista = () => {
  const [selected, setSelected] = useState(2);
  return (
  <div>
    <h3>List</h3>
    <List<Element>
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
