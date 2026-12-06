import { useId, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import { useControllableState } from "../../hooks";
import { cx } from "../../utils/cx";
import "./styles.css";

export interface SidebarItem {
  /** Unique id, matched against `activeId` */
  id: string;
  /** Visible text. In collapsed mode it is visually hidden and, when it is a string, shown as `title` */
  label: ReactNode;
  /** Icon shown before the label (and alone in collapsed mode) */
  icon?: ReactNode;
  /** Destination. Leaf items with `href` render as links, otherwise as buttons */
  href?: string;
  /** Click handler, called before `onNavigate` */
  onClick?: (item: SidebarItem) => void;
  /** Counter or tag shown after the label */
  badge?: ReactNode;
  /** Nested items. An item with children is a collapsible group */
  children?: SidebarItem[];
}

export interface SidebarLabels {
  /** Accessible label of the collapse toggle while expanded */
  collapse?: string;
  /** Accessible label of the collapse toggle while collapsed */
  expand?: string;
}

export interface SidebarProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** Navigation tree */
  items: SidebarItem[];
  /** Id of the current item (`aria-current="page"`) */
  activeId?: string;
  /** Called when a leaf item is activated */
  onNavigate?: (item: SidebarItem) => void;
  /** Icon-only mode (controlled) */
  collapsed?: boolean;
  /** Initial icon-only mode (uncontrolled) */
  defaultCollapsed?: boolean;
  /** Called when the collapse toggle is used */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Show the collapse toggle button */
  collapsible?: boolean;
  /** Content above the menu (logo, workspace switcher…) */
  header?: ReactNode;
  /** Content below the menu (user, settings…) */
  footer?: ReactNode;
  /** Accessible label of the `<nav>` */
  "aria-label"?: string;
  /** Overridable texts */
  labels?: SidebarLabels;
}

const DEFAULT_LABELS: Required<SidebarLabels> = {
  collapse: "Collapse sidebar",
  expand: "Expand sidebar",
};

const containsId = (item: SidebarItem, id: string | undefined): boolean =>
  id !== undefined && (item.children ?? []).some((child) => child.id === id || containsId(child, id));

const titleOf = (label: ReactNode) => (typeof label === "string" || typeof label === "number" ? String(label) : undefined);

const depthStyle = (depth: number): CSSProperties | undefined =>
  depth > 0 ? ({ "--ds-sidebar-depth": depth } as CSSProperties) : undefined;

/** Vertical navigation menu with nested collapsible groups and an icon-only collapsed mode. */
function Sidebar({
  items,
  activeId,
  onNavigate,
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  collapsible = true,
  header,
  footer,
  "aria-label": ariaLabel = "Sidebar",
  labels,
  className,
  ...rest
}: SidebarProps) {
  const l = { ...DEFAULT_LABELS, ...labels };
  const [collapsed, setCollapsed] = useControllableState(collapsedProp, defaultCollapsed, onCollapsedChange);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const baseId = useId();

  const isExpanded = (item: SidebarItem) => expanded[item.id] ?? containsId(item, activeId);

  const renderItems = (list: SidebarItem[], depth: number): ReactNode =>
    list.map((item) => {
      const title = collapsed ? titleOf(item.label) : undefined;
      const content = (
        <>
          {item.icon !== undefined && (
            <span className="ds-sidebar__icon" aria-hidden="true">
              {item.icon}
            </span>
          )}
          <span className="ds-sidebar__label">{item.label}</span>
          {item.badge !== undefined && <span className="ds-sidebar__badge">{item.badge}</span>}
        </>
      );

      if (item.children && item.children.length > 0) {
        const open = isExpanded(item);
        const groupId = `${baseId}-group-${item.id}`;
        const hasActive = containsId(item, activeId);
        return (
          <li key={item.id} className="ds-sidebar__item">
            <button
              type="button"
              className={cx(
                "ds-sidebar__link",
                "ds-sidebar__group-toggle",
                hasActive && "ds-sidebar__link--has-active"
              )}
              style={depthStyle(depth)}
              aria-expanded={open}
              aria-controls={groupId}
              title={title}
              onClick={() => {
                item.onClick?.(item);
                setExpanded((prev) => ({ ...prev, [item.id]: !open }));
              }}
            >
              {content}
              <svg
                className={cx("ds-sidebar__chevron", open && "ds-sidebar__chevron--open")}
                viewBox="0 0 24 24"
                width="14"
                height="14"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
            <ul id={groupId} className="ds-sidebar__list ds-sidebar__list--nested" hidden={!open}>
              {renderItems(item.children, depth + 1)}
            </ul>
          </li>
        );
      }

      const active = item.id === activeId;
      const linkProps = {
        className: cx("ds-sidebar__link", active && "ds-sidebar__link--active"),
        "aria-current": active ? ("page" as const) : undefined,
        title,
        style: depthStyle(depth),
        onClick: () => {
          item.onClick?.(item);
          onNavigate?.(item);
        },
      };
      return (
        <li key={item.id} className="ds-sidebar__item">
          {item.href !== undefined ? (
            <a href={item.href} {...linkProps}>
              {content}
            </a>
          ) : (
            <button type="button" {...linkProps}>
              {content}
            </button>
          )}
        </li>
      );
    });

  return (
    <aside className={cx("ds-sidebar", collapsed && "ds-sidebar--collapsed", className)} {...rest}>
      {(header !== undefined || collapsible) && (
        <div className="ds-sidebar__header">
          {header !== undefined && <div className="ds-sidebar__header-content">{header}</div>}
          {collapsible && (
            <button
              type="button"
              className="ds-sidebar__collapse"
              aria-label={collapsed ? l.expand : l.collapse}
              title={collapsed ? l.expand : l.collapse}
              aria-expanded={!collapsed}
              onClick={() => setCollapsed(!collapsed)}
            >
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
                <path
                  d={collapsed ? "M9 6l6 6-6 6" : "M15 6l-6 6 6 6"}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          )}
        </div>
      )}
      <nav aria-label={ariaLabel} className="ds-sidebar__nav">
        <ul className="ds-sidebar__list">{renderItems(items, 0)}</ul>
      </nav>
      {footer !== undefined && <div className="ds-sidebar__footer">{footer}</div>}
    </aside>
  );
}

export default Sidebar;
