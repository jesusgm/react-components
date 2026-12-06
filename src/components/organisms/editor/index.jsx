import React from "react";
import PropTypes from "prop-types";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import {
  ClassicEditor,
  Essentials,
  Paragraph,
  Heading,
  Bold,
  Italic,
  Link,
  List,
  BlockQuote,
  Undo,
} from "ckeditor5";
import "ckeditor5/ckeditor5.css";

import "./styles.css";

const propTypes = {
  /** Value of editor content */
  value: PropTypes.string,
  /** Function thats triggers on each change */
  onChange: PropTypes.func,
  /** Function that is trigger on loses focus */
  onBlur: PropTypes.func,
  /** Function that is trigger on catch focus */
  onFocus: PropTypes.func,
};

const config = {
  licenseKey: "GPL",
  plugins: [Essentials, Paragraph, Heading, Bold, Italic, Link, List, BlockQuote, Undo],
  toolbar: [
    "undo",
    "redo",
    "|",
    "heading",
    "|",
    "bold",
    "italic",
    "link",
    "|",
    "bulletedList",
    "numberedList",
    "blockQuote",
  ],
};

function Editor({ onChange, onBlur, onFocus, value = "" }) {
  return (
    <div className="ds-editor">
      <CKEditor
        editor={ClassicEditor}
        config={config}
        data={value}
        onChange={(event, editor) => {
          if (onChange) onChange(editor.getData());
        }}
        onBlur={(event, editor) => {
          if (onBlur) onBlur(editor);
        }}
        onFocus={(event, editor) => {
          if (onFocus) onFocus(editor);
        }}
      />
    </div>
  );
}

Editor.propTypes = propTypes;

export default Editor;
