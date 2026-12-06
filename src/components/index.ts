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
export { default as Spinner } from "./atoms/spinner";
export type { SpinnerProps, SpinnerSize } from "./atoms/spinner";
export { default as Badge } from "./atoms/badge";
export type { BadgeProps, BadgeVariant, BadgeSize } from "./atoms/badge";
export { default as Avatar, getInitials } from "./atoms/avatar";
export type { AvatarProps, AvatarSize, AvatarShape } from "./atoms/avatar";
export { default as Link } from "./atoms/link";
export type { LinkProps, LinkVariant } from "./atoms/link";
export { default as Text, Heading } from "./atoms/typography";
export type { TextProps, TextElement, TextSize, TextTone, TextWeight, HeadingProps, HeadingLevel, HeadingSize } from "./atoms/typography";
export { default as Skeleton } from "./atoms/skeleton";
export type { SkeletonProps, SkeletonVariant } from "./atoms/skeleton";
export { default as ProgressBar } from "./atoms/progress-bar";
export type { ProgressBarProps, ProgressBarVariant, ProgressBarSize } from "./atoms/progress-bar";
export { default as Divider } from "./atoms/divider";
export type { DividerProps, DividerOrientation } from "./atoms/divider";
export { default as Label } from "./atoms/label";
export type { LabelProps } from "./atoms/label";
export { default as TextInput } from "./atoms/text-input";
export type { TextInputProps, TextInputSize } from "./atoms/text-input";
export { default as Textarea } from "./atoms/textarea";
export type { TextareaProps, TextareaResize } from "./atoms/textarea";
export { default as Checkbox } from "./atoms/checkbox";
export type { CheckboxProps } from "./atoms/checkbox";
export { default as Radio, RadioGroup } from "./atoms/radio";
export type { RadioProps, RadioGroupProps, RadioGroupOrientation } from "./atoms/radio";
export { default as Switch } from "./atoms/switch";
export type { SwitchProps, SwitchSize } from "./atoms/switch";
export { default as VisuallyHidden } from "./atoms/visually-hidden";
export type { VisuallyHiddenProps } from "./atoms/visually-hidden";
export { default as Kbd } from "./atoms/kbd";
export type { KbdProps } from "./atoms/kbd";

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
export { default as Tabs } from "./molecules/tabs";
export type { TabsProps, TabItem, TabsOrientation, TabsActivation } from "./molecules/tabs";
export { default as Pagination, getPageItems } from "./molecules/pagination";
export type { PaginationProps, PaginationLabels, PageItem } from "./molecules/pagination";
export { default as Card, CardHeader, CardBody, CardFooter, CardMedia } from "./molecules/card";
export type { CardProps, CardVariant, CardPadding, CardHeaderProps, CardBodyProps, CardFooterProps, CardMediaProps } from "./molecules/card";
export { default as Breadcrumb } from "./molecules/breadcrumb";
export type { BreadcrumbProps, BreadcrumbItem } from "./molecules/breadcrumb";
export { default as Accordion } from "./molecules/accordion";
export type { AccordionProps, AccordionItem } from "./molecules/accordion";
export { default as EmptyState } from "./molecules/empty-state";
export type { EmptyStateProps, EmptyStateSize } from "./molecules/empty-state";
export { default as Alert } from "./molecules/alert";
export type { AlertProps, AlertVariant } from "./molecules/alert";
export { default as Popover, computePosition } from "./molecules/popover";
export type { PopoverProps, Placement as PopoverPlacement, PlacementSide, PlacementAlign } from "./molecules/popover";
export { default as Tooltip } from "./molecules/tooltip";
export type { TooltipProps } from "./molecules/tooltip";
export { default as DropdownMenu } from "./molecules/dropdown-menu";
export type { DropdownMenuProps, DropdownMenuItem, DropdownMenuAction, DropdownMenuSeparator, DropdownMenuLabel } from "./molecules/dropdown-menu";
export { default as FormField } from "./molecules/form-field";
export type { FormFieldProps, FormFieldControlProps } from "./molecules/form-field";
export { default as Select } from "./molecules/select";
export type { SelectProps, SelectOption, SelectSize } from "./molecules/select";
export { default as SearchInput } from "./molecules/search-input";
export type { SearchInputProps } from "./molecules/search-input";
export { default as NumberStepper } from "./molecules/number-stepper";
export type { NumberStepperProps, NumberStepperSize } from "./molecules/number-stepper";
export { default as SegmentedControl, ButtonGroup } from "./molecules/segmented-control";
export type { SegmentedControlProps, SegmentedControlOption, SegmentedControlSize, ButtonGroupProps, ButtonGroupOrientation } from "./molecules/segmented-control";
export { default as Rating } from "./molecules/rating";
export type { RatingProps, RatingSize } from "./molecules/rating";

// Organisms
export { default as Editor } from "./organisms/editor";
export type { EditorProps } from "./organisms/editor";
export { default as Presenter } from "./organisms/presenter";
export type { PresenterProps, PresenterSlide } from "./organisms/presenter";
export { default as Slider } from "./organisms/slider";
export type { SliderProps, SliderImage, SliderLabels } from "./organisms/slider";
export { default as Table } from "./organisms/table";
export type { TableProps, TableRow, TablePagination } from "./organisms/table";
export { default as Terminal } from "./organisms/terminal";
export type { TerminalProps } from "./organisms/terminal";
export { default as Header } from "./organisms/header";
export type { HeaderProps, HeaderLink, HeaderLabels } from "./organisms/header";
export { default as Sidebar } from "./organisms/sidebar";
export type { SidebarProps, SidebarItem, SidebarLabels } from "./organisms/sidebar";
export { default as Wizard } from "./organisms/wizard";
export type { WizardProps, WizardStep, WizardLabels } from "./organisms/wizard";
export { default as Modal } from "./organisms/modal";
export type { ModalProps, ModalSize } from "./organisms/modal";
export { default as Drawer } from "./organisms/drawer";
export type { DrawerProps, DrawerSide, DrawerSize } from "./organisms/drawer";
export { default as ToastProvider, Toast, useToast } from "./organisms/toast";
export type { ToastProps, ToastOptions, ToastVariant, ToastPlacement, ToastAction, ToastApi, ToastProviderProps } from "./organisms/toast";
export { default as Form, useForm, Field, FormActions } from "./organisms/form";
export type { FormProps, FieldProps, FormActionsProps, FormActionsAlign, FieldRules, FieldLengthRule, FieldRenderProps, FormApi, FormErrors, FormSubmitHelpers, FormTouched, FormValidateOn, FormValues } from "./organisms/form";
export { default as Combobox } from "./organisms/combobox";
export type { ComboboxProps, ComboboxSingleProps, ComboboxMultipleProps, ComboboxBaseProps, ComboboxOption, ComboboxFilter, ComboboxSize } from "./organisms/combobox";
export { default as DatePicker, Calendar } from "./organisms/date-picker";
export type { DatePickerProps, CalendarProps, WeekStart } from "./organisms/date-picker";
export { default as CommandPalette, scoreCommand } from "./organisms/command-palette";
export type { CommandPaletteProps, CommandPaletteCommand, ScorableCommand } from "./organisms/command-palette";

// Utilities and hooks
export { default as Portal } from "./utils/portal";
export type { PortalProps } from "./utils/portal";
export { default as ThemeProvider, useTheme } from "./utils/theme-provider";
export type { Theme, ThemeContextValue, ThemeProviderProps } from "./utils/theme-provider";
export { useControllableState, useClickOutside, useFocusTrap, getFocusable } from "./hooks";
