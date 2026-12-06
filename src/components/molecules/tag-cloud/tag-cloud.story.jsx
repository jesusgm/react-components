import React from "react";
import TagCloud from "./index";

export default {
  title: "Molecules/Tag Cloud",
  component: TagCloud,
};

const tags = [
  { id: 1, name: "React", percentage: 100 },
  { id: 2, name: "Vite", percentage: 80 },
  { id: 3, name: "Storybook", percentage: 90 },
  { id: 4, name: "CSS", percentage: 50 },
  { id: 5, name: "Tokens", percentage: 60 },
  { id: 6, name: "Atomic Design", percentage: 95 },
  { id: 7, name: "JavaScript", percentage: 100 },
  { id: 8, name: "Vitest", percentage: 40 },
  { id: 9, name: "Accesibilidad", percentage: 70 },
  { id: 10, name: "Dark mode", percentage: 55 },
  { id: 11, name: "Chart.js", percentage: 35 },
  { id: 12, name: "Componentes", percentage: 85 },
  { id: 13, name: "Hooks", percentage: 65 },
  { id: 14, name: "BEM", percentage: 30 },
];

export const TagCloudExample = () => (
  <div>
    <h3>Tag cloud</h3>
    <p>Las etiquetas se colocan en espiral sin solaparse y se recolocan con animación cada 5 segundos.</p>
    <TagCloud tags={tags} interval={5} height="360px" />
    <p>Sin dependencias externas: los colores salen de los tokens semánticos del sistema de diseño.</p>
  </div>
);
