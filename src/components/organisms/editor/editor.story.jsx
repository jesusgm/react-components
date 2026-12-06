import React from "react";
import Editor from "./index";
import Code from "../../atoms/code-highlighter";

export default {
  title: "Organisms/Editor"
};

const imports = `    
npm install --save @ckeditor/ckeditor5-react 
npm install --save ckeditor5
`;

export const editor = () => (
  <div>
    <h2>Editor</h2>
    <h3>Example</h3>
    <Editor onChange={v => console.log(v)} />
    <h3>Dependencies</h3>
    <Code lang="bash">{imports}</Code>
  </div>
);
