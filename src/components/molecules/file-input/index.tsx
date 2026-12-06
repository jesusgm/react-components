import { Component, createRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFile, faXmark } from "@fortawesome/free-solid-svg-icons";
import "./styles.css";

export interface FileItem {
  name: string;
  lastModified: number;
  /** Size in bytes */
  size: number;
  /** MIME type */
  type: string;
  /** File content read as text */
  content: string | ArrayBuffer | null;
}

export interface FileInputProps {
  /** Initial files */
  value?: FileItem[];
  /** Name of the field */
  name: string;
  /** Called with the current file list after every change */
  onChange: (files: FileItem[]) => void;
  /** Text of the drop area */
  label?: string;
}

interface FileInputState {
  fileList: FileItem[];
}

class FileInput extends Component<FileInputProps, FileInputState> {
  private id: number;
  private fileReaders: FileReader[];
  private fileInputRef = createRef<HTMLInputElement>();
  private dropAreaRef = createRef<HTMLDivElement>();

  constructor(props: FileInputProps) {
    super(props);

    this.id = Math.floor(Math.random() * 100000 + 1);
    this.fileReaders = [];

    this.state = {
      fileList: props.value ? props.value : []
    };

    this.handleFile = this.handleFile.bind(this);
    this.asignEventListeners = this.asignEventListeners.bind(this);
    this.readFileContent = this.readFileContent.bind(this);
  }

  componentDidUpdate() {
    const { onChange } = this.props;
    const { fileList } = this.state;
    onChange(fileList);
  }

  componentDidMount() {
    this.asignEventListeners();
  }

  asignEventListeners() {
    const input = this.fileInputRef.current;
    const dropArea = this.dropAreaRef.current;
    if (!input || !dropArea) return;
    input.addEventListener(
      "change",
      this.handleFile,
      false
    );
    dropArea.addEventListener(
      "click",
      () => input.click(),
      false
    );
    dropArea.addEventListener(
      "dragover",
      this.handleDragOver,
      false
    );
    dropArea.addEventListener("drop", this.handleFile, false);
  }

  handleFile(event: Event) {
    const { fileList } = this.state;

    event.stopPropagation();
    event.preventDefault();

    const fromInput = (event.target as HTMLInputElement | null)?.files;
    const fromDrop = (event as DragEvent).dataTransfer?.files;
    const files = Array.from(fromInput || fromDrop || []);
    files.forEach((file, index) => {
      const fr = new FileReader();
      fr.onload = () => this.readFileContent(file, fileList.length + index);
      this.fileReaders[fileList.length + index] = fr;
      fr.readAsText(file);
    });
  }

  readFileContent(file: File, index: number) {
    this.setState(prevState => ({
      fileList: [
        ...prevState.fileList,
        {
          name: file.name,
          lastModified: file.lastModified,
          size: file.size,
          type: file.type,
          content: this.fileReaders[index].result
        }
      ]
    }));
  }

  handleDragOver(evt: DragEvent) {
    evt.stopPropagation();
    evt.preventDefault();
    if (evt.dataTransfer) evt.dataTransfer.dropEffect = "copy"; // Explicitly show this is a copy.
  }

  render() {
    const { name, label = "Arrastra ficheros aquí o haz clic para seleccionarlos" } = this.props;
    const { fileList } = this.state;

    return (
      <div className="ds-file-input">
        <div
          className="ds-file-input__drop-area"
          ref={this.dropAreaRef}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              this.fileInputRef.current?.click();
            }
          }}
        >
          {label}
        </div>
        <input
          className="ds-file-input__field"
          id={`file-input-${this.id}`}
          ref={this.fileInputRef}
          type="file"
          name={name}
          multiple
        />
        {fileList.length > 0 ? (
          <ul className="ds-file-input__list">
            {fileList.map((file, i) => (
              <li className="ds-file-input__file" key={file.name + i}>
                <FontAwesomeIcon icon={faFile} className="ds-file-input__icon" />
                <span className="ds-file-input__name">{file.name}</span>
                <button
                  type="button"
                  className="ds-file-input__remove"
                  aria-label={`Quitar ${file.name}`}
                  onClick={() =>
                    this.setState((prevState) => ({
                      fileList: prevState.fileList.filter((_f, fi) => i !== fi),
                    }))
                  }
                >
                  <FontAwesomeIcon icon={faXmark} />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    );
  }
}

export default FileInput;
