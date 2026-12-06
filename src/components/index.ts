/*
 * Public API of the component library.
 *
 * Importing from this barrel requires ALL optional peer dependencies to be installed.
 * Prefer the per-component entry points (e.g. `@jesusgm/react-components/button`).
 */

// Atoms
export { default as Button } from "./atoms/button";
export type { ButtonProps, ButtonVariant, ButtonSize } from "./atoms/button";
export { default as Icon } from "./atoms/icon";
export type { IconProps, IconFont, IconSize } from "./atoms/icon";
export { default as CodeHighlighter } from "./atoms/code-highlighter";
export type { CodeHighlighterProps } from "./atoms/code-highlighter";
export { default as VideoPlayer } from "./atoms/video-player";
export type { VideoPlayerProps } from "./atoms/video-player";

// Molecules
export { default as BinaryClock } from "./molecules/binary-clock";
export { default as Chart } from "./molecules/chart";
export type { ChartProps, ChartDataset } from "./molecules/chart";
export { default as ConflictResolver } from "./molecules/conflict-resolver";
export type { ConflictResolverProps, Conflict, ConflictId, ConflictResolution } from "./molecules/conflict-resolver";
export { default as DropableList, Draggable } from "./molecules/dropable-list";
export type { DropableListProps, DropableItem, DraggableProps } from "./molecules/dropable-list";
export { default as FileInput } from "./molecules/file-input";
export type { FileInputProps, FileItem } from "./molecules/file-input";
export { default as List } from "./molecules/list";
export type { ListProps, ListItemProps } from "./molecules/list";
export { default as TagCloud } from "./molecules/tag-cloud";
export type { TagCloudProps, Tag } from "./molecules/tag-cloud";
export { default as VirtualizedList, SlowList } from "./molecules/virtualized-list";
export type { VirtualizedListProps, SlowListProps, RowData } from "./molecules/virtualized-list";

// Organisms
export { default as Editor } from "./organisms/editor";
export type { EditorProps } from "./organisms/editor";
export { default as Presenter } from "./organisms/presenter";
export type { PresenterProps, PresenterSlide } from "./organisms/presenter";
export { default as Slider } from "./organisms/slider";
export type { SliderProps } from "./organisms/slider";
export { default as Table } from "./organisms/table";
export type { TableProps, TableRow, TablePagination } from "./organisms/table";
export { default as Terminal } from "./organisms/terminal";
export type { TerminalProps } from "./organisms/terminal";
