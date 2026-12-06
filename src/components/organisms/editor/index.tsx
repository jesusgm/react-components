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
  type EditorConfig,
} from "ckeditor5";
import "ckeditor5/ckeditor5.css";

import "./styles.css";

export interface EditorProps {
  /** Value of editor content (HTML) */
  value?: string;
  /** Called with the editor HTML on each change */
  onChange?: (data: string) => void;
  /** Called when the editor loses focus */
  onBlur?: (editor: ClassicEditor) => void;
  /** Called when the editor gets focus */
  onFocus?: (editor: ClassicEditor) => void;
}

const config: EditorConfig = {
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

function Editor({ onChange, onBlur, onFocus, value = "" }: EditorProps) {
  return (
    <div className="ds-editor">
      <CKEditor
        editor={ClassicEditor}
        config={config}
        data={value}
        onChange={(_event, editor) => {
          if (onChange) onChange(editor.getData());
        }}
        onBlur={(_event, editor) => {
          if (onBlur) onBlur(editor);
        }}
        onFocus={(_event, editor) => {
          if (onFocus) onFocus(editor);
        }}
      />
    </div>
  );
}

export default Editor;
